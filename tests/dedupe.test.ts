import { describe, expect, it } from "vitest";

import { buildGuidOrHash, normalizeTitle } from "@/server/dedupe";

describe("dedupe", () => {
  it("normalizes titles deterministically", () => {
    expect(normalizeTitle("  Hallo    Welt  ")).toBe("hallo welt");
  });

  it("prioritizes guid when available", () => {
    const a = buildGuidOrHash({
      sourceId: "src1",
      guid: "guid-123",
      title: "Alpha",
      publishedAt: new Date("2026-01-01T12:00:00Z"),
      normalizedUrl: "https://example.com/a",
    });

    const b = buildGuidOrHash({
      sourceId: "src1",
      guid: "guid-123",
      title: "Beta",
      publishedAt: new Date("2026-01-02T12:00:00Z"),
      normalizedUrl: "https://example.com/b",
    });

    expect(a).toBe(b);
  });

  it("falls back to title/date/url hash", () => {
    const a = buildGuidOrHash({
      sourceId: "src1",
      title: "Titel A",
      publishedAt: new Date("2026-01-01T00:00:00Z"),
      normalizedUrl: "https://example.com/a",
    });

    const b = buildGuidOrHash({
      sourceId: "src1",
      title: "Titel A",
      publishedAt: new Date("2026-01-01T12:00:00Z"),
      normalizedUrl: "https://example.com/a",
    });

    expect(a).toBe(b);
  });
});
