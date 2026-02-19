import Link from "next/link";

import { formatRelative } from "@/lib/date";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getSourceOverview } from "@/server/queries";

export const revalidate = 300;

export default async function SourcesPage() {
  const sources = await getSourceOverview();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">Quellen</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Übersicht aller aktivierten Feeds inklusive Artikelvolumen und letzter
          Aktivität.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sources.map((source) => (
          <Card key={source.id} className="bg-white/80 dark:bg-slate-950/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3 text-lg">
                <span>{source.name}</span>
                <span className="text-muted-foreground text-sm font-normal">
                  {source._count.articles} Artikel
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-muted-foreground">
                Letzte Aktivität:{" "}
                {source.latestPublishedAt
                  ? formatRelative(source.latestPublishedAt)
                  : "Noch keine Artikel"}
              </p>
              <p className="text-muted-foreground">
                Sprache: {source.language === "en" ? "Englisch" : "Deutsch"}
              </p>
              <p className="text-muted-foreground line-clamp-2">Feed: {source.feedUrl}</p>
              <Button asChild size="sm" variant="outline">
                <Link href={`/sources/${source.id}`}>Zur Quelle</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
