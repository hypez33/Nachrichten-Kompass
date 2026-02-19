import { ExternalLink, MessageCircle, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatAbsolute, formatRelative } from "@/lib/date";

type ArticleCardProps = {
  article: {
    id: string;
    title: string;
    url: string;
    commentUrl: string | null;
    publishedAt: Date;
    summary: string | null;
    imageUrl: string | null;
    category: string | null;
    source: {
      id: string;
      name: string;
    };
  };
  index?: number;
};

export function ArticleCard({ article, index = 0 }: ArticleCardProps) {
  const sourceInitials = article.source.name
    .split(" ")
    .slice(0, 2)
    .map((chunk) => chunk.charAt(0).toUpperCase())
    .join("");

  const delay = `${Math.min(index * 40, 280)}ms`;

  return (
    <Card
      className="reveal-up group overflow-hidden border-white/65 bg-white/85 backdrop-blur-md hover:-translate-y-1 hover:shadow-xl dark:bg-slate-950/55"
      style={{ animationDelay: delay }}
    >
      <div className="relative">
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="from-primary/15 via-cyan-300/20 to-accent/25 flex h-44 items-center justify-center bg-gradient-to-br">
            <span className="font-display text-3xl font-semibold text-primary/80">
              {sourceInitials}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent" />

        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
          <Badge variant="secondary" className="bg-black/45 text-white backdrop-blur-sm">
            {article.source.name}
          </Badge>
          <span
            className="rounded-full bg-black/45 px-2 py-1 text-[11px] text-white backdrop-blur-sm"
            title={formatAbsolute(article.publishedAt)}
          >
            {formatRelative(article.publishedAt)}
          </span>
        </div>
      </div>

      <CardHeader className="gap-3 pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {article.category ? (
            <Badge variant="outline" className="border-primary/30 text-primary">
              {article.category}
            </Badge>
          ) : null}
          <span className="text-muted-foreground inline-flex items-center gap-1">
            <Sparkles className="size-3" /> Metadata only
          </span>
        </div>

        <CardTitle className="font-display line-clamp-3 text-xl leading-[1.18]">
          {article.title}
        </CardTitle>

        {article.summary ? (
          <CardDescription className="text-muted-foreground line-clamp-3 text-sm leading-relaxed">
            {article.summary}
          </CardDescription>
        ) : null}
      </CardHeader>

      <CardFooter className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-5">
        <Button asChild size="sm">
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            Zum Artikel <ExternalLink className="size-4" />
          </a>
        </Button>
        {article.commentUrl ? (
          <Button asChild variant="outline" size="sm">
            <a href={article.commentUrl} target="_blank" rel="noopener noreferrer">
              Kommentare <MessageCircle className="size-4" />
            </a>
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}
