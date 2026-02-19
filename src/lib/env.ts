import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required."),
  INGEST_TOKEN: z.string().min(16, "INGEST_TOKEN must be at least 16 characters."),
  ADMIN_PASSWORD: z
    .string()
    .min(8, "ADMIN_PASSWORD must be at least 8 characters."),
  INGEST_USER_AGENT: z
    .string()
    .min(4)
    .default("de-news-aggregator/1.0 (+https://example.org)"),
  NEXT_PUBLIC_APP_NAME: z.string().min(2).default("Nachrichten Kompass"),
});

const parsed = schema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  INGEST_TOKEN: process.env.INGEST_TOKEN,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  INGEST_USER_AGENT: process.env.INGEST_USER_AGENT,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
});

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid environment variables:\n${formatted}`);
}

export const env = parsed.data;
