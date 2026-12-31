import { describe, expect, it } from "vitest";

import {
  focusRingWidth,
  focusVisibleOutline,
  isVisibleLength,
  nonTextContrastPairs,
  printFailingPairs,
  screenFailingPairs,
  stylesheet,
  textContrastPairs,
} from "@/app/token-contrast.harness";

import { contrastRatio } from "@/lib/contrast-ratio";

const textOnPage = [
  ["text on page", "--color-text", "--color-bg", 4.5],
] as const;

describe("colour token contrast", () => {
  it("returns 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("keeps screen text, muted text, and badges at WCAG AA", () => {
    expect(
      screenFailingPairs(stylesheet("globals.css"), textContrastPairs()),
    ).toEqual([]);
  });

  it("keeps screen focus rings and badge borders at 3:1", () => {
    expect(
      screenFailingPairs(stylesheet("globals.css"), nonTextContrastPairs()),
    ).toEqual([]);
  });

  it("draws a visible focus-visible outline from the focus-ring tokens", () => {
    const css = stylesheet("globals.css");

    expect(focusVisibleOutline(css)).toBe(
      "var(--focus-ring-width) solid var(--focus-ring)",
    );
    expect(isVisibleLength(focusRingWidth(css) ?? "")).toBe(true);
  });

  it("ignores a commented focus-visible outline", () => {
    const css = `/* :focus-visible { outline: 2px solid #111111; } */
:root { --focus-ring-width: 0px; }`;

    expect(focusVisibleOutline(css)).toBeUndefined();
    expect(isVisibleLength(focusRingWidth(css) ?? "")).toBe(false);
  });

  it("fails screen contrast when a later print token hides a default failure", () => {
    const css = `:root { --color-text: #cccccc; --color-bg: #ffffff; }
@media print { :root { --color-text: #111111; --color-bg: #ffffff; } }`;

    expect(screenFailingPairs(css, textOnPage)).not.toEqual([]);
    expect(printFailingPairs(css, textOnPage)).toEqual([]);
  });

  it("fails print contrast when print tokens miss WCAG AA", () => {
    const css = `:root { --color-text: #111111; --color-bg: #ffffff; }
@media print { :root { --color-text: #cccccc; --color-bg: #ffffff; } }`;

    expect(screenFailingPairs(css, textOnPage)).toEqual([]);
    expect(printFailingPairs(css, textOnPage)).not.toEqual([]);
  });

  it("keeps print text, muted text, and badges at WCAG AA", () => {
    expect(
      printFailingPairs(stylesheet("print.css"), textContrastPairs()),
    ).toEqual([]);
  });
});
