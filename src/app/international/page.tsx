import Link from "next/link";
import { ArrowLeft, Globe2, Orbit } from "lucide-react";

import { ArticleCard } from "@/components/article-card";
import { FiltersBar } from "@/components/filters-bar";
import { PaginationControls } from "@/components/pagination-controls";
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
      <section className="glass-panel reveal-up relative overflow-hidden p-5 lg:p-8">
        <div className="from-primary/20 to-accent/20 absolute -top-10 -right-14 size-48 rounded-full bg-gradient-to-br blur-2xl" />
        <div className="relative space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/65 bg-white/70 px-3 py-1 text-xs font-medium dark:border-white/15 dark:bg-slate-900/70">
            <Orbit className="text-primary size-3.5" />
            Global Wire (EN)
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">
              International News Desk. <span className="headline-gradient">Global context in seconds.</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
              English-language headlines from major international publishers.
              Metadata only and direct source links by design.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ButtonBack />
            <div className="rounded-xl border border-white/65 bg-white/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-950/50">
              <span className="text-muted-foreground mr-1">Active sources:</span>
              <span className="font-display text-base">{sources.length}</span>
            </div>
            <div className="rounded-xl border border-white/65 bg-white/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-950/50">
              <span className="text-muted-foreground mr-1">Articles:</span>
              <span className="font-display text-base">{feed.total}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal-up flex flex-wrap gap-2" style={{ animationDelay: "80ms" }}>
        {CATEGORIES.map((category) => {
          const params = new URLSearchParams();
          params.set("category", category);
          params.set("page", "1");

          return (
            <Link key={category} href={`/international?${params.toString()}`}>
              <span className="hover:bg-secondary inline-flex cursor-pointer items-center rounded-full border border-white/60 bg-white/70 px-3 py-1.5 text-xs font-medium shadow-sm transition-colors dark:border-white/10 dark:bg-slate-950/45">
                <Globe2 className="text-primary mr-1 size-3" />
                {EN_CATEGORY_LABELS[category] ?? category}
              </span>
            </Link>
          );
        })}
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
        <h2 className="font-display text-2xl font-semibold tracking-tight">Top Stories</h2>
        {feed.topStories.length === 0 ? (
          <p className="text-muted-foreground">No articles available yet.</p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {feed.topStories.map((article, index) => (
              <ArticleCard key={`intl-top-${article.id}`} article={article} index={index} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight">Latest</h2>
        {feed.latest.length === 0 ? (
          <p className="text-muted-foreground">No matches for the current filters.</p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {feed.latest.map((article, index) => (
              <ArticleCard key={`intl-latest-${article.id}`} article={article} index={index} />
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

function ButtonBack() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1 rounded-xl border border-white/65 bg-white/70 px-3 py-2 text-xs font-medium shadow-sm transition-colors hover:bg-white dark:border-white/10 dark:bg-slate-950/50 dark:hover:bg-slate-900"
    >
      <ArrowLeft className="size-3.5" /> Back to German Front Page
    </Link>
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
