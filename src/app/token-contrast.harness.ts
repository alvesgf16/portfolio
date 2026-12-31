import { readFileSync } from "node:fs";
import path from "node:path";

import { matchingCloseIndex } from "@/app/css-block.harness";

import { contrastRatio } from "@/lib/contrast-ratio";

type ContrastPair = readonly [string, string, string, number];

type CssChunk = {
  prelude: string;
  body: string | undefined;
};

const hexTokenPattern = /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g;
const lengthPattern = /^(\d+(?:\.\d+)?)(px|rem|em)$/;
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

export function screenFailingPairs(
  css: string,
  pairs: readonly ContrastPair[],
): string[] {
  const failures = screenTokenMaps(css).flatMap((tokens) =>
    failingPairsIn(tokens, pairs),
  );

  return [...new Set(failures)];
}

export function printFailingPairs(
  css: string,
  pairs: readonly ContrastPair[],
): string[] {
  return failingPairsIn(printTokensIn(css), pairs);
}

export function focusVisibleOutline(css: string): string | undefined {
  const rule = ruleBody(withoutComments(css), ":focus-visible");

  return rule === undefined ? undefined : declarationValue(rule, "outline");
}

export function focusRingWidth(css: string): string | undefined {
  return customPropertyValue(withoutComments(css), "--focus-ring-width");
}

export function isVisibleLength(value: string): boolean {
  const match = lengthPattern.exec(value.trim());

  return match !== null && Number(match[1]) > 0;
}

function screenTokenMaps(css: string): Map<string, string>[] {
  const source = withoutComments(css);
  const defaults = hexTokensIn(unconditionalCss(source));
  const mediaMaps = screenMediaBodies(source).map((body) =>
    mergedTokens(defaults, hexTokensIn(body)),
  );

  return [defaults, ...mediaMaps];
}

function printTokensIn(css: string): Map<string, string> {
  const source = withoutComments(css);
  const defaults = hexTokensIn(unconditionalCss(source));
  const printed = printMediaBodies(source).map((body) => hexTokensIn(body));

  return printed.reduce(mergedTokens, defaults);
}

function failingPairsIn(
  tokens: Map<string, string>,
  pairs: readonly ContrastPair[],
): string[] {
  const failureOf = (pair: ContrastPair) => pairFailure(tokens, pair);

  return pairs.flatMap(failureOf);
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

function hexTokensIn(css: string): Map<string, string> {
  const toEntry = (match: RegExpMatchArray): [string, string] => [
    `--${match[1]}`,
    match[2] ?? "",
  ];

  return new Map([...css.matchAll(hexTokenPattern)].map(toEntry));
}

function mergedTokens(
  base: Map<string, string>,
  overlay: Map<string, string>,
): Map<string, string> {
  return new Map([...base, ...overlay]);
}

function unconditionalCss(css: string): string {
  const chunks = topLevelChunks(css);
  const unconditional = chunks.filter((chunk) => !isMediaChunk(chunk));

  return unconditional.map(chunkCss).join("\n");
}

function screenMediaBodies(css: string): string[] {
  return mediaBodies(css, appliesOnScreen);
}

function printMediaBodies(css: string): string[] {
  return mediaBodies(css, appliesInPrint);
}

function mediaBodies(
  css: string,
  applies: (prelude: string) => boolean,
): string[] {
  return topLevelChunks(css)
    .filter((chunk) => isMediaChunk(chunk) && applies(chunk.prelude))
    .flatMap(nestedMediaBodies);
}

function nestedMediaBodies(chunk: CssChunk): string[] {
  const body = chunk.body ?? "";
  const nested = mediaBodies(body, () => true);

  return [body, ...nested];
}

function isMediaChunk(chunk: CssChunk): boolean {
  return chunk.body !== undefined && chunk.prelude.startsWith("@media");
}

function appliesOnScreen(prelude: string): boolean {
  return !isPrintOnly(prelude);
}

function appliesInPrint(prelude: string): boolean {
  return !isScreenOnly(prelude);
}

function isPrintOnly(prelude: string): boolean {
  const query = mediaQuery(prelude);

  return (
    query === "print" ||
    query.startsWith("print ") ||
    query.startsWith("only print")
  );
}

function isScreenOnly(prelude: string): boolean {
  const query = mediaQuery(prelude);

  return (
    query === "screen" ||
    query.startsWith("screen ") ||
    query.startsWith("only screen") ||
    query === "not print"
  );
}

function mediaQuery(prelude: string): string {
  return prelude.replace(/^@media\s+/u, "").trim();
}

function chunkCss(chunk: CssChunk): string {
  return chunk.body === undefined
    ? chunk.prelude
    : `${chunk.prelude}{${chunk.body}}`;
}

function topLevelChunks(css: string): CssChunk[] {
  return collectChunks(css, 0, []);
}

function collectChunks(
  css: string,
  from: number,
  chunks: CssChunk[],
): CssChunk[] {
  if (from >= css.length) {
    return chunks;
  }

  const openIndex = css.indexOf("{", from);
  const strayClose = css.indexOf("}", from);

  if (openIndex < 0 || (strayClose >= 0 && strayClose < openIndex)) {
    return trailingChunk(css, from, chunks);
  }

  const prelude = css.slice(from, openIndex).trim();
  const endIndex = matchingCloseIndex(css, openIndex);
  const body = css.slice(openIndex + 1, endIndex);

  return collectChunks(css, endIndex + 1, [...chunks, { prelude, body }]);
}

function trailingChunk(
  css: string,
  from: number,
  chunks: CssChunk[],
): CssChunk[] {
  const prelude = css.slice(from).trim();

  return prelude.length === 0
    ? chunks
    : [...chunks, { prelude, body: undefined }];
}

function ruleBody(css: string, selector: string): string | undefined {
  const chunks = allRuleChunks(css);
  const match = chunks.find((chunk) =>
    selectorParts(chunk.prelude).includes(selector),
  );

  return match?.body;
}

function allRuleChunks(css: string): CssChunk[] {
  return topLevelChunks(css).flatMap(ruleChunksIn);
}

function ruleChunksIn(chunk: CssChunk): CssChunk[] {
  if (chunk.body === undefined) {
    return [];
  }

  if (chunk.prelude.startsWith("@")) {
    return allRuleChunks(chunk.body);
  }

  return [chunk];
}

function selectorParts(selector: string): string[] {
  return selector.split(",").map((part) => part.trim());
}

function declarationValue(block: string, property: string): string | undefined {
  const declarations = block.split(";").map((entry) => entry.trim());
  const match = declarations.find((entry) => entry.startsWith(`${property}:`));

  return match?.slice(property.length + 1).trim();
}

function customPropertyValue(css: string, name: string): string | undefined {
  const pattern = new RegExp(`${name}:\\s*([^;]+);`);
  const match = pattern.exec(css);

  return match?.[1]?.trim();
}

function withoutComments(css: string): string {
  return css.replaceAll(/\/\*[\s\S]*?\*\//g, "");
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
