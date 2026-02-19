"use client";

import { Search } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ALL = "__all__";

type FiltersBarLabels = {
  searchPlaceholder: string;
  categoryPlaceholder: string;
  sourcePlaceholder: string;
  allCategories: string;
  allSources: string;
  applyButton: string;
  resetButton: string;
  categoryLabels?: Record<string, string>;
};

type FiltersBarProps = {
  categories: string[];
  sources: Array<{ id: string; name: string }>;
  initial: {
    query: string;
    category: string;
    sourceId: string;
  };
  labels?: FiltersBarLabels;
};

const DEFAULT_LABELS: FiltersBarLabels = {
  searchPlaceholder: "Suche im Titel",
  categoryPlaceholder: "Kategorie",
  sourcePlaceholder: "Quelle",
  allCategories: "Alle Kategorien",
  allSources: "Alle Quellen",
  applyButton: "Filter anwenden",
  resetButton: "Zurücksetzen",
};

export function FiltersBar({ categories, sources, initial, labels }: FiltersBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const ui = labels ?? DEFAULT_LABELS;

  const [query, setQuery] = useState(initial.query);
  const [category, setCategory] = useState(initial.category || ALL);
  const [sourceId, setSourceId] = useState(initial.sourceId || ALL);

  const hasFilters = useMemo(() => {
    return Boolean(query || (category !== ALL && category) || (sourceId !== ALL && sourceId));
  }, [query, category, sourceId]);

  const applyFilters = () => {
    const searchParams = new URLSearchParams();

    if (query.trim()) {
      searchParams.set("q", query.trim());
    }

    if (category !== ALL) {
      searchParams.set("category", category);
    }

    if (sourceId !== ALL) {
      searchParams.set("source", sourceId);
    }

    searchParams.set("page", "1");

    startTransition(() => {
      const qs = searchParams.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  };

  const clearFilters = () => {
    setQuery("");
    setCategory(ALL);
    setSourceId(ALL);
    startTransition(() => {
      router.push(pathname);
    });
  };

  return (
    <div className="glass-panel reveal-up grid gap-4 p-4 md:p-5">
      <div className="grid gap-3 lg:grid-cols-[1.2fr_0.9fr_0.9fr_auto]">
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder={ui.searchPlaceholder}
            className="h-10 rounded-xl border-white/70 bg-white/80 pl-9 dark:border-white/10 dark:bg-slate-950/60"
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="h-10 rounded-xl border-white/70 bg-white/80 dark:border-white/10 dark:bg-slate-950/60">
            <SelectValue placeholder={ui.categoryPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{ui.allCategories}</SelectItem>
            {categories.map((value) => (
              <SelectItem key={value} value={value}>
                {ui.categoryLabels?.[value] ?? value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sourceId} onValueChange={setSourceId}>
          <SelectTrigger className="h-10 rounded-xl border-white/70 bg-white/80 dark:border-white/10 dark:bg-slate-950/60">
            <SelectValue placeholder={ui.sourcePlaceholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{ui.allSources}</SelectItem>
            {sources.map((source) => (
              <SelectItem key={source.id} value={source.id}>
                {source.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          <Button onClick={applyFilters} disabled={isPending} className="w-full">
            {ui.applyButton}
          </Button>
          <Button
            variant="outline"
            onClick={clearFilters}
            disabled={!hasFilters || isPending}
            className="w-full"
          >
            {ui.resetButton}
          </Button>
        </div>
      </div>
    </div>
  );
}
