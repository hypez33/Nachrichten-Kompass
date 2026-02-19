import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";

import { CATEGORIES } from "@/lib/categories";
import { db } from "@/server/db";

const PAGE_SIZE = 18;

export type FeedFilters = {
  page: number;
  query?: string;
  category?: string;
  sourceId?: string;
  language?: string;
};

export type SourceOption = {
  id: string;
  name: string;
};

export async function getEnabledSources(language?: string): Promise<SourceOption[]> {
  const key = `enabled-sources-${language ?? "all"}`;

  const loader = unstable_cache(
    async () => {
      return db.source.findMany({
        where: {
          enabled: true,
          ...(language ? { language } : {}),
        },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      });
    },
    [key],
    {
      revalidate: 300,
      tags: ["sources"],
    },
  );

  return loader();
}

export async function getHomeFeed(filters: FeedFilters) {
  const key = JSON.stringify(filters);

  const loader = unstable_cache(
    async () => {
      const where = buildArticleWhere(filters);
      const skip = (filters.page - 1) * PAGE_SIZE;
      const topThreshold = new Date(Date.now() - 1000 * 60 * 60 * 24);

      const [topStoriesRaw, latest, total] = await Promise.all([
        db.article.findMany({
          where: {
            ...where,
            publishedAt: { gte: topThreshold },
          },
          include: {
            source: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { publishedAt: "desc" },
          take: 6,
        }),
        db.article.findMany({
          where,
          include: {
            source: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { publishedAt: "desc" },
          skip,
          take: PAGE_SIZE,
        }),
        db.article.count({ where }),
      ]);

      const topStories =
        topStoriesRaw.length >= 4
          ? topStoriesRaw
          : await db.article.findMany({
              where,
              include: {
                source: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
              orderBy: { publishedAt: "desc" },
              take: 6,
            });

      return {
        topStories,
        latest,
        total,
        hasNextPage: skip + PAGE_SIZE < total,
      };
    },
    ["home-feed", key],
    {
      revalidate: 180,
      tags: ["articles"],
    },
  );

  return loader();
}

export async function getArticlesBySource(options: {
  sourceId: string;
  page: number;
  query?: string;
}) {
  const key = JSON.stringify(options);

  const loader = unstable_cache(
    async () => {
      const where: Prisma.ArticleWhereInput = {
        sourceId: options.sourceId,
      };

      if (options.query?.trim()) {
        where.title = { contains: options.query.trim() };
      }

      const skip = (options.page - 1) * PAGE_SIZE;

      const [articles, total] = await Promise.all([
        db.article.findMany({
          where,
          include: {
            source: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { publishedAt: "desc" },
          skip,
          take: PAGE_SIZE,
        }),
        db.article.count({ where }),
      ]);

      return {
        articles,
        total,
        hasNextPage: skip + PAGE_SIZE < total,
      };
    },
    ["source-feed", key],
    {
      revalidate: 180,
      tags: ["articles"],
    },
  );

  return loader();
}

export async function getArticlesByCategory(options: {
  category: string;
  page: number;
  sourceId?: string;
  query?: string;
  language?: string;
}) {
  const key = JSON.stringify(options);

  const loader = unstable_cache(
    async () => {
      const where = buildArticleWhere({
        page: options.page,
        category: options.category,
        sourceId: options.sourceId,
        query: options.query,
        language: options.language,
      });

      const skip = (options.page - 1) * PAGE_SIZE;

      const [articles, total] = await Promise.all([
        db.article.findMany({
          where,
          include: {
            source: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { publishedAt: "desc" },
          skip,
          take: PAGE_SIZE,
        }),
        db.article.count({ where }),
      ]);

      return {
        articles,
        total,
        hasNextPage: skip + PAGE_SIZE < total,
      };
    },
    ["category-feed", key],
    {
      revalidate: 180,
      tags: ["articles"],
    },
  );

  return loader();
}

export async function getSourceOverview() {
  const loader = unstable_cache(
    async () => {
      const sources = await db.source.findMany({
        where: { enabled: true },
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { articles: true },
          },
        },
      });

      return Promise.all(
        sources.map(async (source) => {
          const latestArticle = await db.article.findFirst({
            where: { sourceId: source.id },
            orderBy: { publishedAt: "desc" },
            select: {
              publishedAt: true,
            },
          });

          return {
            ...source,
            latestPublishedAt: latestArticle?.publishedAt ?? null,
          };
        }),
      );
    },
    ["source-overview"],
    {
      revalidate: 300,
      tags: ["sources", "articles"],
    },
  );

  return loader();
}

export async function getSourceById(sourceId: string) {
  const key = `source-${sourceId}`;

  const loader = unstable_cache(
    async () => {
      return db.source.findUnique({
        where: { id: sourceId },
      });
    },
    [key],
    {
      revalidate: 300,
      tags: ["sources"],
    },
  );

  return loader();
}

export function getCategoryOptions(): string[] {
  return [...CATEGORIES];
}

function buildArticleWhere(filters: {
  query?: string;
  category?: string;
  sourceId?: string;
  language?: string;
  page?: number;
}): Prisma.ArticleWhereInput {
  const where: Prisma.ArticleWhereInput = {};

  if (filters.query?.trim()) {
    where.title = {
      contains: filters.query.trim(),
    };
  }

  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.sourceId) {
    where.sourceId = filters.sourceId;
  }

  if (filters.language) {
    where.source = {
      is: {
        language: filters.language,
      },
    };
  }

  return where;
}
