import { describe, expect, it } from "vitest";

import { normalizeUrl } from "@/lib/url";

describe("normalizeUrl", () => {
  it("removes tracking params and hash", () => {
    const input = "https://Example.com/news/story/?utm_source=test&gclid=abc&id=42#comments";

    expect(normalizeUrl(input)).toBe("https://example.com/news/story?id=42");
  });

  it("sorts remaining query params and strips trailing slash", () => {
    const input = "https://www.example.org/a/b/?z=3&a=1&fbclid=abc";

    expect(normalizeUrl(input)).toBe("https://www.example.org/a/b?a=1&z=3");
  });

  it("returns null for non-http protocols", () => {
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
  });
});
