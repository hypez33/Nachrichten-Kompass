import type { CategoryName } from "@/lib/categories";
import { CATEGORIES } from "@/lib/categories";

const KEYWORDS: Record<CategoryName, string[]> = {
  Politik: [
    "bundestag",
    "kanzler",
    "regierung",
    "wahl",
    "koalition",
    "parlament",
    "ministerium",
    "ukraine",
    "nato",
    "eu",
    "union",
    "gesetz",
    "government",
    "election",
    "parliament",
    "minister",
    "senate",
    "diplomacy",
    "sanctions",
    "war",
  ],
  Wirtschaft: [
    "börse",
    "inflation",
    "zinsen",
    "konjunktur",
    "arbeitsmarkt",
    "wirtschaft",
    "unternehmen",
    "dax",
    "rezession",
    "bank",
    "tarif",
    "economy",
    "market",
    "stocks",
    "inflation",
    "interest rates",
    "trade",
    "jobs",
    "earnings",
  ],
  Sport: [
    "bundesliga",
    "champions league",
    "dfb",
    "fifa",
    "olympia",
    "renn",
    "formel 1",
    "tennis",
    "handball",
    "eishockey",
    "football",
    "soccer",
    "premier league",
    "nba",
    "olympics",
    "formula 1",
  ],
  Tech: [
    "ki",
    "künstliche intelligenz",
    "software",
    "open source",
    "chip",
    "cloud",
    "cyber",
    "datenschutz",
    "app",
    "startup",
    "gadget",
    "ai",
    "technology",
    "startup",
    "software",
    "cybersecurity",
    "chip",
    "cloud",
  ],
  Entertainment: [
    "film",
    "serie",
    "musik",
    "promi",
    "streaming",
    "kultur",
    "festival",
    "tv",
    "entertainment",
    "movie",
    "series",
    "music",
    "celebrity",
    "streaming",
    "culture",
  ],
  Regional: [
    "berlin",
    "hamburg",
    "münchen",
    "nrw",
    "bayern",
    "sachsen",
    "hessen",
    "lokal",
    "region",
    "kommunal",
    "local",
    "state",
    "city",
    "regional",
  ],
};

export function mapCategory(
  title: string | null | undefined,
  summary: string | null | undefined,
): CategoryName | null {
  const text = `${title ?? ""} ${summary ?? ""}`.toLowerCase();
  const normalized = ` ${text.replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  if (!text.trim()) {
    return null;
  }

  let winningCategory: CategoryName | null = null;
  let winningScore = 0;

  for (const category of CATEGORIES) {
    const score = KEYWORDS[category].reduce((acc, keyword) => {
      return acc + Number(matchesKeyword(normalized, keyword));
    }, 0);

    if (score > winningScore) {
      winningScore = score;
      winningCategory = category;
    }
  }

  return winningScore === 0 ? null : winningCategory;
}

function matchesKeyword(normalizedText: string, keyword: string): boolean {
  const normalizedKeyword = keyword.toLowerCase().trim();

  if (normalizedKeyword.length <= 3) {
    return normalizedText.includes(` ${normalizedKeyword} `);
  }

  return normalizedText.includes(normalizedKeyword);
}
