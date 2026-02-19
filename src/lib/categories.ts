export const CATEGORIES = [
  "Politik",
  "Wirtschaft",
  "Sport",
  "Tech",
  "Entertainment",
  "Regional",
] as const;

export type CategoryName = (typeof CATEGORIES)[number];

export const CATEGORY_SLUGS: Record<CategoryName, string> = {
  Politik: "politik",
  Wirtschaft: "wirtschaft",
  Sport: "sport",
  Tech: "tech",
  Entertainment: "entertainment",
  Regional: "regional",
};

export const SLUG_TO_CATEGORY: Record<string, CategoryName> = Object.entries(
  CATEGORY_SLUGS,
).reduce((acc, [name, slug]) => {
  acc[slug] = name as CategoryName;
  return acc;
}, {} as Record<string, CategoryName>);

export function categoryToSlug(category: string): string {
  return CATEGORY_SLUGS[category as CategoryName] ?? category.toLowerCase();
}

export function slugToCategory(slug: string): CategoryName | null {
  return SLUG_TO_CATEGORY[slug] ?? null;
}
