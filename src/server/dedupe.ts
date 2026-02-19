import { createHash } from "node:crypto";

type BuildGuidHashInput = {
  sourceId: string;
  guid?: string | null;
  title: string;
  publishedAt: Date;
  normalizedUrl: string;
};

export function buildGuidOrHash(input: BuildGuidHashInput): string {
  const { sourceId, guid, title, publishedAt, normalizedUrl } = input;

  if (guid && guid.trim()) {
    return sha256(`${sourceId}|guid|${guid.trim()}`);
  }

  const normalizedTitle = normalizeTitle(title);
  const day = publishedAt.toISOString().slice(0, 10);

  return sha256(`${sourceId}|hash|${normalizedTitle}|${day}|${normalizedUrl}`);
}

export function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, " ");
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
