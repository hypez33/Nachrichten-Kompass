import { notFound } from "next/navigation";

import { ArticleCard } from "@/components/article-card";
import { PaginationControls } from "@/components/pagination-controls";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getArticlesBySource, getSourceById } from "@/server/queries";

type SearchParams = Record<string, string | string[] | undefined>;

export const revalidate = 180;

export default async function SourceDetailPage(props: {
  params: { id: string } | Promise<{ id: string }>;
  searchParams: SearchParams | Promise<SearchParams>;
}) {
  const params = await Promise.resolve(props.params);
  const searchParams = await Promise.resolve(props.searchParams);

  const page = toPositiveNumber(single(searchParams.page), 1);
  const query = single(searchParams.q) ?? "";

  const [source, feed] = await Promise.all([
    getSourceById(params.id),
    getArticlesBySource({
      sourceId: params.id,
      page,
      query,
    }),
  ]);

  if (!source) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel reveal-up space-y-2 p-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight">{source.name}</h1>
        <p className="text-muted-foreground text-sm">Feed: {source.feedUrl}</p>
      </section>

      <form className="glass-panel flex max-w-xl items-center gap-2 p-3">
        <Input name="q" defaultValue={query} placeholder="Titel durchsuchen" />
        <input type="hidden" name="page" value="1" />
        <Button type="submit" variant="outline">
          Suchen
        </Button>
      </form>

      {feed.articles.length === 0 ? (
        <p className="text-muted-foreground">Keine Artikel für diese Quelle gefunden.</p>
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
        basePath={`/sources/${params.id}`}
        search={{
          query,
          category: "",
          sourceId: "",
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
