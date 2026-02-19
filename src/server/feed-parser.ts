import Parser from "rss-parser";

import { env } from "@/lib/env";

type ParsedFeed = {
  title: string;
  items: Array<Parser.Item & Record<string, unknown>>;
};

const parser = new Parser<unknown, Parser.Item & Record<string, unknown>>({
  customFields: {
    item: [
      "comments",
      "description",
      "content:encoded",
      "dc:creator",
      "media:content",
      "media:thumbnail",
    ],
  },
});

export async function fetchAndParseFeed(feedUrl: string): Promise<ParsedFeed> {
  const response = await fetch(feedUrl, {
    headers: {
      "User-Agent": env.INGEST_USER_AGENT,
      Accept: "application/rss+xml, application/atom+xml, text/xml;q=0.9, */*;q=0.8",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`Feed request failed (${response.status})`);
  }

  const xml = await response.text();
  const feed = await parser.parseString(xml);

  return {
    title: feed.title ?? "Untitled Feed",
    items: feed.items ?? [],
  };
}

export function extractImageUrl(
  item: Parser.Item & Record<string, unknown>,
): string | null {
  const enclosure = item.enclosure as { url?: string; type?: string } | undefined;
  if (enclosure?.url && (!enclosure.type || enclosure.type.startsWith("image/"))) {
    return enclosure.url;
  }

  const mediaContent = item["media:content"];
  if (Array.isArray(mediaContent)) {
    for (const entry of mediaContent) {
      const url = extractMediaUrl(entry);
      if (url) {
        return url;
      }
    }
  } else if (mediaContent) {
    const url = extractMediaUrl(mediaContent);
    if (url) {
      return url;
    }
  }

  const mediaThumbnail = item["media:thumbnail"];
  if (Array.isArray(mediaThumbnail)) {
    for (const entry of mediaThumbnail) {
      const url = extractMediaUrl(entry);
      if (url) {
        return url;
      }
    }
  }

  const htmlBody = [item.content, item["content:encoded"], item.contentSnippet]
    .filter(Boolean)
    .join(" ");

  const match = htmlBody.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] ?? null;
}

function extractMediaUrl(entry: unknown): string | null {
  if (!entry || typeof entry !== "object") {
    return null;
  }

  const direct = (entry as { url?: string }).url;
  if (typeof direct === "string") {
    return direct;
  }

  const attrs = (entry as { $?: { url?: string } }).$;
  if (attrs?.url) {
    return attrs.url;
  }

  return null;
}
