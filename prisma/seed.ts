import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function toJsonArray(values: string[]): string {
  return JSON.stringify(values);
}

type SeedSource = {
  name: string;
  baseUrl: string;
  feedUrl: string;
  language: "de" | "en";
  categories: string;
  hasComments: boolean;
  commentUrlPattern: string | null;
  enabled: boolean;
  fetchIntervalMinutes: number;
};

const sources: SeedSource[] = [
  {
    name: "Tagesschau",
    baseUrl: "https://www.tagesschau.de",
    feedUrl: "https://www.tagesschau.de/xml/rss2",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "ZDF heute",
    baseUrl: "https://www.zdf.de",
    feedUrl: "https://www.zdf.de/rss/zdf/nachrichten",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "Deutschlandfunk",
    baseUrl: "https://www.deutschlandfunk.de",
    feedUrl: "https://www.deutschlandfunk.de/nachrichten-100.rss",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 30,
  },
  {
    name: "DER SPIEGEL",
    baseUrl: "https://www.spiegel.de",
    feedUrl: "https://www.spiegel.de/schlagzeilen/tops/index.rss",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Entertainment"]),
    hasComments: true,
    commentUrlPattern: "{url}#kommentare",
    enabled: true,
    fetchIntervalMinutes: 15,
  },
  {
    name: "ZEIT ONLINE",
    baseUrl: "https://www.zeit.de",
    feedUrl: "https://newsfeed.zeit.de/index",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Entertainment"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "Sueddeutsche.de",
    baseUrl: "https://www.sueddeutsche.de",
    feedUrl: "https://rss.sueddeutsche.de/rss/Topthemen",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Sport"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "FAZ.NET",
    baseUrl: "https://www.faz.net",
    feedUrl: "https://www.faz.net/rss/aktuell/",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Sport"]),
    hasComments: true,
    commentUrlPattern: "{url}#lesermeinungen",
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "Handelsblatt",
    baseUrl: "https://www.handelsblatt.com",
    feedUrl: "https://www.handelsblatt.com/contentexport/feed/schlagzeilen",
    language: "de",
    categories: toJsonArray(["Wirtschaft", "Politik"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 15,
  },
  {
    name: "heise online",
    baseUrl: "https://www.heise.de",
    feedUrl: "https://www.heise.de/rss/heise-atom.xml",
    language: "de",
    categories: toJsonArray(["Tech", "Wirtschaft"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 10,
  },
  {
    name: "t3n",
    baseUrl: "https://t3n.de",
    feedUrl: "https://t3n.de/rss.xml",
    language: "de",
    categories: toJsonArray(["Tech", "Wirtschaft"]),
    hasComments: true,
    commentUrlPattern: "{url}#kommentare",
    enabled: true,
    fetchIntervalMinutes: 15,
  },
  {
    name: "Golem.de",
    baseUrl: "https://www.golem.de",
    feedUrl: "https://rss.golem.de/rss.php?feed=RSS2.0",
    language: "de",
    categories: toJsonArray(["Tech"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 15,
  },
  {
    name: "RND",
    baseUrl: "https://www.rnd.de",
    feedUrl: "https://www.rnd.de/arc/outboundfeeds/rss/",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Sport", "Entertainment"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 15,
  },
  {
    name: "MDR Nachrichten",
    baseUrl: "https://www.mdr.de",
    feedUrl: "https://www.mdr.de/nachrichten/index-rss.xml",
    language: "de",
    categories: toJsonArray(["Regional", "Politik"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 30,
  },
  {
    name: "Tagesspiegel",
    baseUrl: "https://www.tagesspiegel.de",
    feedUrl: "https://www.tagesspiegel.de/contentexport/feed/home",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "n-tv",
    baseUrl: "https://www.n-tv.de",
    feedUrl: "https://www.n-tv.de/rss",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Sport"]),
    hasComments: true,
    commentUrlPattern: "{url}#comments",
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "ORF News",
    baseUrl: "https://orf.at",
    feedUrl: "https://rss.orf.at/news.xml",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 25,
  },
  {
    name: "NZZ",
    baseUrl: "https://www.nzz.ch",
    feedUrl: "https://www.nzz.ch/recent.rss",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: true,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 25,
  },
  {
    name: "stern.de",
    baseUrl: "https://www.stern.de",
    feedUrl: "https://www.stern.de/feed/standard/all",
    language: "de",
    categories: toJsonArray(["Politik", "Wirtschaft", "Entertainment"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "kicker",
    baseUrl: "https://www.kicker.de",
    feedUrl: "https://newsfeed.kicker.de/news/aktuell",
    language: "de",
    categories: toJsonArray(["Sport"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "BBC World",
    baseUrl: "https://www.bbc.com",
    feedUrl: "https://feeds.bbci.co.uk/news/world/rss.xml",
    language: "en",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "The New York Times",
    baseUrl: "https://www.nytimes.com",
    feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml",
    language: "en",
    categories: toJsonArray(["Politik", "Wirtschaft", "Entertainment"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "The Guardian World",
    baseUrl: "https://www.theguardian.com",
    feedUrl: "https://www.theguardian.com/world/rss",
    language: "en",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "DW English",
    baseUrl: "https://www.dw.com",
    feedUrl: "https://rss.dw.com/xml/rss-en-all",
    language: "en",
    categories: toJsonArray(["Politik", "Wirtschaft", "Tech"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "Al Jazeera English",
    baseUrl: "https://www.aljazeera.com",
    feedUrl: "https://www.aljazeera.com/xml/rss/all.xml",
    language: "en",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "Sky News World",
    baseUrl: "https://news.sky.com",
    feedUrl: "https://feeds.skynews.com/feeds/rss/world.xml",
    language: "en",
    categories: toJsonArray(["Politik", "Wirtschaft", "Regional"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
  {
    name: "NPR News",
    baseUrl: "https://www.npr.org",
    feedUrl: "https://feeds.npr.org/1001/rss.xml",
    language: "en",
    categories: toJsonArray(["Politik", "Wirtschaft", "Entertainment"]),
    hasComments: false,
    commentUrlPattern: null,
    enabled: true,
    fetchIntervalMinutes: 20,
  },
];

async function main(): Promise<void> {
  const sourceNames = sources.map((source) => source.name);

  await prisma.source.deleteMany({
    where: {
      name: {
        notIn: sourceNames,
      },
    },
  });

  for (const source of sources) {
    await prisma.source.upsert({
      where: { name: source.name },
      update: source,
      create: source,
    });
  }

  console.log(`Seed completed: ${sources.length} sources upserted.`);
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
