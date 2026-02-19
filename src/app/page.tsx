import Link from "next/link";
import { Globe2, Radar, Sparkles } from "lucide-react";

import { ArticleCard } from "@/components/article-card";
import { FiltersBar } from "@/components/filters-bar";
import { LegalDialog } from "@/components/legal-dialog";
import { PaginationControls } from "@/components/pagination-controls";
import { Button } from "@/components/ui/button";
import { categoryToSlug, CATEGORIES } from "@/lib/categories";
import { getCategoryOptions, getEnabledSources, getHomeFeed } from "@/server/queries";

export const revalidate = 180;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function HomePage(props: {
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
    getEnabledSources("de"),
    getCategoryOptions(),
    getHomeFeed({
      page,
      query: filters.query,
      category: filters.category,
      sourceId: filters.sourceId,
      language: "de",
    }),
  ]);

  return (
    <div className="space-y-8">
      <section className="glass-panel reveal-up relative overflow-hidden p-5 lg:p-8">
        <div className="float-soft from-primary/20 to-accent/20 absolute -top-16 -right-16 size-52 rounded-full bg-gradient-to-br blur-2xl" />
        <div className="relative space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1 text-xs font-medium dark:border-white/15 dark:bg-slate-900/70">
            <Radar className="text-primary size-3.5" />
            Live Feed Deutschland
          </div>

          <div className="space-y-3">
            <h1 className="font-display max-w-4xl text-4xl leading-[1.06] font-semibold tracking-tight sm:text-5xl">
              Nachrichtenlage auf einen Blick. <span className="headline-gradient">Klar, schnell, kuratiert.</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
              Unabhängiger Meta-Aggregator für den deutschsprachigen Raum.
              Volltexte bleiben bei den Originalquellen. Wir zeigen nur Feed-Metadaten,
              damit du schnell vergleichen und direkt zur Quelle springen kannst.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LegalDialog />
            <Button asChild variant="outline">
              <Link href="/international">
                Internationale News <Globe2 className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/65 bg-white/70 p-3 dark:border-white/10 dark:bg-slate-950/50">
              <p className="text-muted-foreground text-xs">Aktive Quellen (DE)</p>
              <p className="font-display text-2xl font-semibold">{sources.length}</p>
            </div>
            <div className="rounded-xl border border-white/65 bg-white/70 p-3 dark:border-white/10 dark:bg-slate-950/50">
              <p className="text-muted-foreground text-xs">Treffer im Feed</p>
              <p className="font-display text-2xl font-semibold">{feed.total}</p>
            </div>
            <div className="rounded-xl border border-white/65 bg-white/70 p-3 dark:border-white/10 dark:bg-slate-950/50">
              <p className="text-muted-foreground text-xs">Kategorien</p>
              <p className="font-display text-2xl font-semibold">{CATEGORIES.length}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal-up space-y-3" style={{ animationDelay: "80ms" }}>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Link key={category} href={`/category/${categoryToSlug(category)}`}>
              <span className="hover:bg-secondary inline-flex cursor-pointer items-center rounded-full border border-white/60 bg-white/70 px-3 py-1.5 text-xs font-medium shadow-sm transition-colors dark:border-white/10 dark:bg-slate-950/45">
                <Sparkles className="text-primary mr-1 size-3" />
                {category}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <FiltersBar categories={categories} sources={sources} initial={filters} />

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight">Top Stories</h2>
        {feed.topStories.length === 0 ? (
          <p className="text-muted-foreground">Noch keine Artikel verfügbar.</p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {feed.topStories.map((article, index) => (
              <ArticleCard key={`top-${article.id}`} article={article} index={index} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight">Latest</h2>
        {feed.latest.length === 0 ? (
          <p className="text-muted-foreground">
            Keine Treffer für die aktuelle Filterkombination.
          </p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {feed.latest.map((article, index) => (
              <ArticleCard key={`latest-${article.id}`} article={article} index={index} />
            ))}
          </div>
        )}
      </section>

      <PaginationControls page={page} hasNextPage={feed.hasNextPage} search={filters} />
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
