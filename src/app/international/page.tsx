import Link from "next/link";

import { ArticleCard } from "@/components/article-card";
import { FiltersBar } from "@/components/filters-bar";
import { PaginationControls } from "@/components/pagination-controls";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES } from "@/lib/categories";
import { getCategoryOptions, getEnabledSources, getHomeFeed } from "@/server/queries";

export const revalidate = 180;

type SearchParams = Record<string, string | string[] | undefined>;

const EN_CATEGORY_LABELS: Record<string, string> = {
  Politik: "Politics",
  Wirtschaft: "Business",
  Sport: "Sport",
  Tech: "Tech",
  Entertainment: "Entertainment",
  Regional: "Regional",
};

export default async function InternationalPage(props: {
  searchParams: SearchParams | Promise<SearchParams>;
}) {
  const searchParams = await Promise.resolve(props.searchParams);
  const page = toPositiveNumber(single(searchParams.page), 1);

  const filters = {
    query: single(searchParams.q) ?? "",
    category: single(searchParams.category) ?? "",
    sourceId: single(searchParams.source) ?? "",
  };

  const [sources, categories, feed] = await Promise.all([
    getEnabledSources("en"),
    getCategoryOptions(),
    getHomeFeed({
      page,
      query: filters.query,
      category: filters.category,
      sourceId: filters.sourceId,
      language: "en",
    }),
  ]);

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">International News</h1>
            <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
              English-language headlines from major international sources.
              Metadata only, always linking to the original publisher.
            </p>
          </div>
          <Link href="/" className="text-primary text-sm hover:underline">
            Back to German Front Page
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const params = new URLSearchParams();
            params.set("category", category);
            params.set("page", "1");

            return (
              <Link key={category} href={`/international?${params.toString()}`}>
                <Badge variant="outline" className="hover:bg-secondary cursor-pointer">
                  {EN_CATEGORY_LABELS[category] ?? category}
                </Badge>
              </Link>
            );
          })}
        </div>
      </section>

      <FiltersBar
        categories={categories}
        sources={sources}
        initial={filters}
        labels={{
          searchPlaceholder: "Search in titles",
          categoryPlaceholder: "Category",
          sourcePlaceholder: "Source",
          allCategories: "All categories",
          allSources: "All sources",
          applyButton: "Apply filters",
          resetButton: "Reset",
          categoryLabels: EN_CATEGORY_LABELS,
        }}
      />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Top Stories</h2>
        {feed.topStories.length === 0 ? (
          <p className="text-muted-foreground">No articles available yet.</p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {feed.topStories.map((article) => (
              <ArticleCard key={`intl-top-${article.id}`} article={article} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Latest</h2>
        {feed.latest.length === 0 ? (
          <p className="text-muted-foreground">No matches for the current filters.</p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {feed.latest.map((article) => (
              <ArticleCard key={`intl-latest-${article.id}`} article={article} />
            ))}
          </div>
        )}
      </section>

      <PaginationControls
        page={page}
        hasNextPage={feed.hasNextPage}
        basePath="/international"
        search={filters}
        labels={{
          previous: "Previous",
          next: "Next",
          page: "Page",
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
