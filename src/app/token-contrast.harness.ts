import { readFileSync } from "node:fs";
import path from "node:path";

import { contrastRatio } from "@/lib/contrast-ratio";

type ContrastPair = readonly [string, string, string, number];

const hexTokenPattern = /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g;
const badgeTones = [
  ["languages", "--badge-languages-fg", "--badge-languages-bg"],
  ["front-end", "--badge-frontend-fg", "--badge-frontend-bg"],
  ["back-end", "--badge-backend-fg", "--badge-backend-bg"],
  ["platforms", "--badge-platforms-fg", "--badge-platforms-bg"],
  ["practices", "--badge-practices-fg", "--badge-practices-bg"],
] as const;

export function stylesheet(fileName: "globals.css" | "print.css"): string {
  return readFileSync(path.join(import.meta.dirname, fileName), "utf8");
}

export function failingPairs(
  css: string,
  pairs: readonly ContrastPair[],
): string[] {
  const tokens = hexTokensIn(css);
  const failureOf = (pair: ContrastPair) => pairFailure(tokens, pair);

  return pairs.flatMap(failureOf);
}

function hexTokensIn(css: string): Map<string, string> {
  const toEntry = (match: RegExpMatchArray): [string, string] => [
    `--${match[1]}`,
    match[2] ?? "",
  ];

  return new Map([...css.matchAll(hexTokenPattern)].map(toEntry));
}

function pairFailure(
  tokens: Map<string, string>,
  pair: ContrastPair,
): string[] {
  const [name, foreground, background, minimum] = pair;
  const ratio = contrastRatio(
    requiredToken(tokens, foreground),
    requiredToken(tokens, background),
  );

  return ratio < minimum ? [`${name} ${ratio.toFixed(2)} < ${minimum}`] : [];
}

function requiredToken(tokens: Map<string, string>, name: string): string {
  const value = tokens.get(name);

  if (value === undefined) {
    throw new Error(`Missing colour token ${name}`);
  }

  return value;
}

export function textContrastPairs(): ContrastPair[] {
  const badgeText = ([name, fg, bg]: (typeof badgeTones)[number]) =>
    [name, fg, bg, 4.5] as const;

  return [
    ["text on page", "--color-text", "--color-bg", 4.5],
    ["muted on page", "--color-text-muted", "--color-bg", 4.5],
    ["text on spotlight", "--color-text", "--color-spotlight-bg", 4.5],
    ["muted on spotlight", "--color-text-muted", "--color-spotlight-bg", 4.5],
    ["tooltip text", "--color-bg", "--color-text", 4.5],
    ...badgeTones.map(badgeText),
  ];
}

export function nonTextContrastPairs(): ContrastPair[] {
  const badgeBorder = ([name, fg]: (typeof badgeTones)[number]) =>
    [`${name} border`, fg, "--color-bg", 3] as const;

  return [
    ["focus ring on page", "--focus-ring", "--color-bg", 3],
    ["focus ring on spotlight", "--focus-ring", "--color-spotlight-bg", 3],
    ...badgeTones.map(badgeBorder),
  ];
}
