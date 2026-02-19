import {
  FetchStatus,
  type Prisma,
  type Source,
} from "@prisma/client";

import { normalizeUrl } from "@/lib/url";
import { db } from "@/server/db";
import { resolveCommentUrl } from "@/server/comment-url";
import { buildGuidOrHash } from "@/server/dedupe";
import { fetchAndParseFeed, extractImageUrl } from "@/server/feed-parser";
import { mapCategory } from "@/server/category-mapper";

const RETRY_DELAYS_MS = [0, 1_000, 2_000];
const SOURCE_DELAY_MS = 700;

type IngestOptions = {
  force?: boolean;
  sourceId?: string;
};

export type SourceIngestResult = {
  sourceId: string;
  sourceName: string;
  status: "success" | "failed" | "skipped";
  itemsFound: number;
  itemsInserted: number;
  errorMessage: string | null;
};

export type IngestSummary = {
  startedAt: string;
  finishedAt: string;
  totalFound: number;
  totalInserted: number;
  results: SourceIngestResult[];
};

export async function ingestEnabledSources(
  options: IngestOptions = {},
): Promise<IngestSummary> {
  const started = new Date();
  const sources = await db.source.findMany({
    where: {
      enabled: true,
      ...(options.sourceId ? { id: options.sourceId } : {}),
    },
    orderBy: { name: "asc" },
  });

  const results: SourceIngestResult[] = [];

  for (const [index, source] of sources.entries()) {
    if (index > 0) {
      await sleep(SOURCE_DELAY_MS);
    }

    const result = await ingestSingleSource(source, options.force ?? false);
    results.push(result);
  }

  const finished = new Date();

  return {
    startedAt: started.toISOString(),
    finishedAt: finished.toISOString(),
    totalFound: results.reduce((acc, item) => acc + item.itemsFound, 0),
    totalInserted: results.reduce((acc, item) => acc + item.itemsInserted, 0),
    results,
  };
}

async function ingestSingleSource(
  source: Source,
  force: boolean,
): Promise<SourceIngestResult> {
  if (!force) {
    const shouldSkip = await isWithinFetchInterval(source);
    if (shouldSkip) {
      await db.fetchLog.create({
        data: {
          sourceId: source.id,
          status: FetchStatus.SKIPPED,
          itemsFound: 0,
          itemsInserted: 0,
          errorMessage: null,
        },
      });

      return {
        sourceId: source.id,
        sourceName: source.name,
        status: "skipped",
        itemsFound: 0,
        itemsInserted: 0,
        errorMessage: null,
      };
    }
  }

  let lastError: string | null = null;

  for (let attempt = 0; attempt < RETRY_DELAYS_MS.length; attempt += 1) {
    if (RETRY_DELAYS_MS[attempt] > 0) {
      await sleep(RETRY_DELAYS_MS[attempt]);
    }

    try {
      const result = await runSourceIngestion(source);

      await db.fetchLog.create({
        data: {
          sourceId: source.id,
          status: FetchStatus.SUCCESS,
          itemsFound: result.itemsFound,
          itemsInserted: result.itemsInserted,
          errorMessage: null,
        },
      });

      return {
        sourceId: source.id,
        sourceName: source.name,
        status: "success",
        itemsFound: result.itemsFound,
        itemsInserted: result.itemsInserted,
        errorMessage: null,
      };
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Unknown ingest failure";
    }
  }

  await db.fetchLog.create({
    data: {
      sourceId: source.id,
      status: FetchStatus.FAILED,
      itemsFound: 0,
      itemsInserted: 0,
      errorMessage: lastError,
    },
  });

  return {
    sourceId: source.id,
    sourceName: source.name,
    status: "failed",
    itemsFound: 0,
    itemsInserted: 0,
    errorMessage: lastError,
  };
}

async function runSourceIngestion(source: Source): Promise<{
  itemsFound: number;
  itemsInserted: number;
}> {
  const feed = await fetchAndParseFeed(source.feedUrl);
  let inserted = 0;

  for (const item of feed.items) {
    const mapped = mapFeedItemToArticle(source, item);
    if (!mapped) {
      continue;
    }

    const exists = await db.article.findFirst({
      where: {
        OR: [
          { url: mapped.url },
          {
            sourceId: source.id,
            guidOrHash: mapped.guidOrHash,
          },
        ],
      },
      select: { id: true },
    });

    if (exists) {
      continue;
    }

    try {
      await db.article.create({ data: mapped });
      inserted += 1;
    } catch (error) {
      if (!isUniqueConstraint(error)) {
        throw error;
      }
    }
  }

  return {
    itemsFound: feed.items.length,
    itemsInserted: inserted,
  };
}

function mapFeedItemToArticle(
  source: Source,
  item: Record<string, unknown>,
): Prisma.ArticleCreateInput | null {
  const title = sanitizeText(readString(item.title));
  const rawUrl = readString(item.link);

  const url = normalizeUrl(rawUrl);
  if (!title || !url) {
    return null;
  }

  const publishedAt = parsePublishedAt(item);
  const summary = sanitizeText(
    readString(item.contentSnippet) ||
      readString(item["content:encoded"]) ||
      readString(item.content) ||
      readString(item.summary) ||
      readString(item.description),
  );

  const imageUrl = normalizeUrl(extractImageUrl(item as never));
  const guid = readString(item.guid) || readString(item.id);
  const guidOrHash = buildGuidOrHash({
    sourceId: source.id,
    guid,
    title,
    publishedAt,
    normalizedUrl: url,
  });

  const commentUrl = resolveCommentUrl({
    feedCommentUrl: readString(item.comments),
    articleUrl: url,
    commentUrlPattern: source.commentUrlPattern,
  });

  const tags = Array.isArray(item.categories) ? item.categories : [];
  const uniqueTags = Array.from(
    new Set(tags.map(extractTagText).filter((tag): tag is string => Boolean(tag))),
  ).slice(0, 12);

  return {
    source: { connect: { id: source.id } },
    title,
    url,
    commentUrl,
    publishedAt,
    author: sanitizeText(readString(item.creator) || readString(item["dc:creator"])),
    summary,
    imageUrl,
    category: mapCategory(title, summary),
    tags: JSON.stringify(uniqueTags),
    guidOrHash,
  };
}

function parsePublishedAt(item: Record<string, unknown>): Date {
  const candidates = [
    readString(item.isoDate),
    readString(item.pubDate),
    readString(item.published),
    readString(item.updated),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    const parsed = new Date(candidate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  return new Date();
}

function sanitizeText(value: string | null): string | null {
  if (!value) {
    return null;
  }

  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTagText(tag: unknown): string | null {
  if (typeof tag === "string") {
    return sanitizeText(tag);
  }

  if (!tag || typeof tag !== "object") {
    return null;
  }

  const record = tag as Record<string, unknown>;
  const nested =
    record._ ?? record.name ?? record.title ?? record.value ?? record["#"];

  if (typeof nested === "string") {
    return sanitizeText(nested);
  }

  return null;
}

function readString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function isUniqueConstraint(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

async function isWithinFetchInterval(source: Source): Promise<boolean> {
  const latest = await db.fetchLog.findFirst({
    where: {
      sourceId: source.id,
      status: FetchStatus.SUCCESS,
    },
    orderBy: { fetchedAt: "desc" },
    select: { fetchedAt: true },
  });

  if (!latest) {
    return false;
  }

  const minutesSinceLastFetch =
    (Date.now() - latest.fetchedAt.getTime()) / (1000 * 60);

  return minutesSinceLastFetch < source.fetchIntervalMinutes;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
