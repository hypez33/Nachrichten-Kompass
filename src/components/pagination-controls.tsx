import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

type PaginationControlsProps = {
  page: number;
  hasNextPage: boolean;
  search: {
    query: string;
    category: string;
    sourceId: string;
  };
  basePath?: string;
  labels?: {
    previous: string;
    next: string;
    page: string;
  };
};

const DEFAULT_LABELS = {
  previous: "Vorherige",
  next: "Nächste",
  page: "Seite",
};

export function PaginationControls({
  page,
  hasNextPage,
  search,
  basePath = "/",
  labels,
}: PaginationControlsProps) {
  const ui = labels ?? DEFAULT_LABELS;

  const buildHref = (nextPage: number) => {
    const params = new URLSearchParams();

    if (search.query) {
      params.set("q", search.query);
    }

    if (search.category) {
      params.set("category", search.category);
    }

    if (search.sourceId) {
      params.set("source", search.sourceId);
    }

    params.set("page", String(nextPage));

    return `${basePath}?${params.toString()}`;
  };

  return (
    <div className="glass-panel reveal-up mt-8 flex items-center justify-between gap-3 p-3">
      <Button asChild variant="outline" disabled={page <= 1}>
        <Link href={buildHref(Math.max(1, page - 1))}>
          <ArrowLeft className="size-4" /> {ui.previous}
        </Link>
      </Button>
      <span className="text-muted-foreground text-sm font-medium">
        {ui.page} {page}
      </span>
      <Button asChild variant="outline" disabled={!hasNextPage}>
        <Link href={buildHref(page + 1)}>
          {ui.next} <ArrowRight className="size-4" />
        </Link>
      </Button>
    </div>
  );
}
