import { readFileSync } from "node:fs";
import path from "node:path";

type CssDeclaration = {
  property: string;
  value: string;
  important: boolean;
};

type CssRule = {
  selectors: string[];
  declarations: CssDeclaration[];
};

type CascadeWinner = {
  value: string;
  important: boolean;
};

const PRINT_MEDIA_OPEN = "@media print {";

export function printStylesheet(): string {
  return readFileSync(path.join(process.cwd(), "src/app/print.css"), "utf8");
}

export function declares(
  stylesheet: string,
  selector: string,
  declaration: string,
): boolean {
  const expected = parseDeclaration(declaration);
  const rules = printMediaBodies(stylesheet).flatMap(rulesIn);

  return selectorParts(selector).every((part) =>
    partHasEffectiveDeclaration(rules, part, expected),
  );
}

function printMediaBodies(stylesheet: string): string[] {
  return collectPrintMediaBodies(normalizeCss(stylesheet), 0, []);
}

function collectPrintMediaBodies(
  css: string,
  searchFrom: number,
  bodies: string[],
): string[] {
  const start = css.indexOf(PRINT_MEDIA_OPEN, searchFrom);

  if (start < 0) {
    return bodies;
  }

  const openIndex = start + PRINT_MEDIA_OPEN.length - 1;
  const closeIndex = matchingCloseIndex(css, openIndex);

  if (closeIndex < 0) {
    return bodies;
  }

  return collectPrintMediaBodies(css, closeIndex + 1, [
    ...bodies,
    css.slice(openIndex + 1, closeIndex),
  ]);
}

function matchingCloseIndex(css: string, openIndex: number): number {
  return walkBraces(css, openIndex, 0);
}

function walkBraces(css: string, index: number, depth: number): number {
  if (index >= css.length) {
    return -1;
  }

  const nextDepth = depthAfter(css.charAt(index), depth);

  if (closesBlock(css.charAt(index), nextDepth)) {
    return index;
  }

  return walkBraces(css, index + 1, nextDepth);
}

function depthAfter(character: string, depth: number): number {
  if (character === "{") {
    return depth + 1;
  }

  if (character === "}") {
    return depth - 1;
  }

  return depth;
}

function closesBlock(character: string, depth: number): boolean {
  return character === "}" && depth === 0;
}

function rulesIn(body: string): CssRule[] {
  return collectRules(body, 0, []);
}

function collectRules(body: string, from: number, rules: CssRule[]): CssRule[] {
  const openIndex = body.indexOf("{", from);

  if (openIndex < 0) {
    return rules;
  }

  const closeIndex = matchingCloseIndex(body, openIndex);

  if (closeIndex < 0) {
    return rules;
  }

  const selector = body.slice(from, openIndex).trim();
  const block = body.slice(openIndex + 1, closeIndex);
  const nextRules = rulesAfter(selector, block, rules);

  return collectRules(body, closeIndex + 1, nextRules);
}

function rulesAfter(
  selector: string,
  block: string,
  rules: CssRule[],
): CssRule[] {
  if (selector.startsWith("@") && block.includes("{")) {
    return [...rules, ...rulesIn(block)];
  }

  return [...rules, ruleFrom(selector, block)];
}

function ruleFrom(selector: string, block: string): CssRule {
  return {
    selectors: selectorParts(selector),
    declarations: declarationsIn(block),
  };
}

function selectorParts(selector: string): string[] {
  return normalizeCss(selector)
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function declarationsIn(block: string): CssDeclaration[] {
  return block
    .split(";")
    .map((entry) => entry.trim())
    .filter((entry) => entry.includes(":"))
    .map(parseDeclaration);
}

function parseDeclaration(declaration: string): CssDeclaration {
  const colon = declaration.indexOf(":");
  const property = declaration.slice(0, colon).trim();
  const rawValue = declaration.slice(colon + 1).trim();
  const important = rawValue.endsWith("!important");
  const value = important
    ? rawValue.slice(0, -"!important".length).trim()
    : rawValue;

  return { property, value, important };
}

function partHasEffectiveDeclaration(
  rules: CssRule[],
  part: string,
  expected: CssDeclaration,
): boolean {
  const winner = effectiveDeclaration(rules, part, expected.property);

  return winner?.value === expected.value;
}

function effectiveDeclaration(
  rules: CssRule[],
  part: string,
  property: string,
): CascadeWinner | undefined {
  return rules.reduce<CascadeWinner | undefined>(
    (winner, rule) => winningDeclaration(winner, rule, part, property),
    undefined,
  );
}

function winningDeclaration(
  winner: CascadeWinner | undefined,
  rule: CssRule,
  part: string,
  property: string,
): CascadeWinner | undefined {
  if (!rule.selectors.includes(part)) {
    return winner;
  }

  const declaration = lastDeclaration(rule.declarations, property);

  if (!declaration) {
    return winner;
  }

  return laterWinner(winner, declaration);
}

function lastDeclaration(
  declarations: CssDeclaration[],
  property: string,
): CssDeclaration | undefined {
  return declarations.findLast(
    (declaration) => declaration.property === property,
  );
}

function laterWinner(
  winner: CascadeWinner | undefined,
  declaration: CssDeclaration,
): CascadeWinner {
  if (winner?.important && !declaration.important) {
    return winner;
  }

  return { value: declaration.value, important: declaration.important };
}

function normalizeCss(css: string): string {
  return css.replaceAll(/\s+/g, " ");
}
