import { describe, expect, it } from "vitest";

import { mapCategory } from "@/server/category-mapper";

describe("mapCategory", () => {
  it("maps politics keywords", () => {
    const result = mapCategory(
      "Bundestag beschließt neues Gesetz",
      "Die Regierung und das Parlament stimmen zu.",
    );

    expect(result).toBe("Politik");
  });

  it("maps tech keywords", () => {
    const result = mapCategory(
      "Neues KI-Startup entwickelt Software",
      "Cloud und Open Source stehen im Fokus.",
    );

    expect(result).toBe("Tech");
  });

  it("maps english politics keywords", () => {
    const result = mapCategory(
      "Government faces pressure before election",
      "Parliament debates new sanctions package.",
    );

    expect(result).toBe("Politik");
  });

  it("returns null if no keywords match", () => {
    const result = mapCategory("Unbekannter Titel", "Neutraler Text ohne Signalwörter");

    expect(result).toBeNull();
  });
});
