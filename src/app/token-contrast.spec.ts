import { describe, expect, it } from "vitest";

import {
  failingPairs,
  nonTextContrastPairs,
  stylesheet,
  textContrastPairs,
} from "@/app/token-contrast.harness";

import { contrastRatio } from "@/lib/contrast-ratio";

describe("colour token contrast", () => {
  it("returns 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("keeps screen text, muted text, and badges at WCAG AA", () => {
    expect(
      failingPairs(stylesheet("globals.css"), textContrastPairs()),
    ).toEqual([]);
  });

  it("keeps screen focus rings and badge borders at 3:1", () => {
    expect(
      failingPairs(stylesheet("globals.css"), nonTextContrastPairs()),
    ).toEqual([]);
  });

  it("draws a visible focus-visible outline from the focus-ring tokens", () => {
    expect(stylesheet("globals.css")).toContain(
      "outline: var(--focus-ring-width) solid var(--focus-ring);",
    );
  });

  it("keeps print text, muted text, and badges at WCAG AA", () => {
    expect(failingPairs(stylesheet("print.css"), textContrastPairs())).toEqual(
      [],
    );
  });
});
