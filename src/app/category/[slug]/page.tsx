import { notFound } from "next/navigation";

import { ArticleCard } from "@/components/article-card";
import { FiltersBar } from "@/components/filters-bar";
import { PaginationControls } from "@/components/pagination-controls";
import { slugToCategory } from "@/lib/categories";
import {
  getArticlesByCategory,
  getEnabledSources,
} from "@/server/queries";

type SearchParams = Record<string, string | string[] | undefined>;

export const revalidate = 180;

export default async function CategoryPage(props: {
  params: { slug: string } | Promise<{ slug: string }>;
  searchParams: SearchParams | Promise<SearchParams>;
}) {
  const params = await Promise.resolve(props.params);
  const searchParams = await Promise.resolve(props.searchParams);
  const category = slugToCategory(params.slug);

  if (!category) {
    notFound();
  }

  const page = toPositiveNumber(single(searchParams.page), 1);
  const query = single(searchParams.q) ?? "";
  const sourceId = single(searchParams.source) ?? "";

  const [sources, feed] = await Promise.all([
    getEnabledSources("de"),
    getArticlesByCategory({
      category,
      page,
      query,
      sourceId: sourceId || undefined,
      language: "de",
    }),
  ]);

  return (
    <div className="space-y-6">
      <section className="glass-panel reveal-up space-y-2 p-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Kategorie: {category}
        </h1>
        <p className="text-muted-foreground text-sm">
          Gefilterte Nachrichten aus allen aktiven Quellen.
        </p>
      </section>

      <FiltersBar
        categories={[category]}
        sources={sources}
        initial={{
          query,
          category,
          sourceId,
        }}
      />

      {feed.articles.length === 0 ? (
        <p className="text-muted-foreground">Keine Treffer in dieser Kategorie.</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {feed.articles.map((article, index) => (
            <ArticleCard key={article.id} article={article} index={index} />
          ))}
        </div>
      )}

      <PaginationControls
        page={page}
        hasNextPage={feed.hasNextPage}
        basePath={`/category/${params.slug}`}
        search={{
          query,
          category,
          sourceId,
        }}
      />
    </div>
  );
}

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function toPositiveNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }

  return Math.floor(parsed);
}
