import { readFileSync } from "node:fs";
import path from "node:path";

type CssDeclaration = {
  property: string;
  value: string;
  important: boolean;
};

type CssAttribute = {
  name: string;
  value: string | undefined;
};

type CssCompound = {
  tag: string | undefined;
  id: string | undefined;
  classes: string[];
  attributes: CssAttribute[];
  pseudoClasses: string[];
  pseudoElement: string | undefined;
  universal: boolean;
};

type CssSelector = {
  raw: string;
  compounds: CssCompound[];
  combinators: string[];
  specificity: Specificity;
};

type Specificity = {
  ids: number;
  classes: number;
  types: number;
};

type CssRule = {
  selectors: CssSelector[];
  declarations: CssDeclaration[];
};

type CascadeWinner = {
  value: string;
  important: boolean;
  specificity: Specificity;
};

type TextScan = {
  value: string;
  next: number;
};

const PRINT_MEDIA_OPEN = "@media print {";
const ZERO_SPECIFICITY: Specificity = { ids: 0, classes: 0, types: 0 };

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
    partHasEffectiveDeclaration(rules, parseSelector(part), expected),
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
    selectors: selectorParts(selector).map(parseSelector),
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

function parseSelector(selector: string): CssSelector {
  const raw = normalizeCss(selector).trim();

  if (raw.startsWith("@")) {
    return {
      raw,
      compounds: [],
      combinators: [],
      specificity: ZERO_SPECIFICITY,
    };
  }

  const chain = selectorChain(raw);
  const compounds = chain.compounds.map(parseCompound);

  return {
    raw,
    compounds,
    combinators: chain.combinators,
    specificity: chainSpecificity(compounds),
  };
}

function selectorChain(selector: string): {
  compounds: string[];
  combinators: string[];
} {
  return collectSelectorChain(selector, 0, 0, [], [], "");
}

function collectSelectorChain(
  selector: string,
  index: number,
  depth: number,
  compounds: string[],
  combinators: string[],
  current: string,
): { compounds: string[]; combinators: string[] } {
  if (index >= selector.length) {
    return finishedChain(compounds, combinators, current);
  }

  return consumeSelectorChar(
    selector,
    index,
    depth,
    compounds,
    combinators,
    current,
  );
}

function consumeSelectorChar(
  selector: string,
  index: number,
  depth: number,
  compounds: string[],
  combinators: string[],
  current: string,
): { compounds: string[]; combinators: string[] } {
  const character = selector.charAt(index);
  const nextDepth = bracketDepth(character, depth);

  if (depth === 0 && isCombinatorStart(character, current)) {
    return takeCombinator(selector, index, compounds, combinators, current);
  }

  return collectSelectorChain(
    selector,
    index + 1,
    nextDepth,
    compounds,
    combinators,
    current + character,
  );
}

function takeCombinator(
  selector: string,
  index: number,
  compounds: string[],
  combinators: string[],
  current: string,
): { compounds: string[]; combinators: string[] } {
  const compound = current.trim();
  const parsed = combinatorAt(selector, index);
  const nextCompounds =
    compound.length > 0 ? [...compounds, compound] : compounds;

  return collectSelectorChain(
    selector,
    parsed.next,
    0,
    nextCompounds,
    [...combinators, parsed.combinator],
    "",
  );
}

function combinatorAt(
  selector: string,
  index: number,
): { combinator: string; next: number } {
  const afterSpace = skipSpaces(selector, index);
  const character = selector.charAt(afterSpace);

  if (isExplicitCombinator(character)) {
    return {
      combinator: character,
      next: skipSpaces(selector, afterSpace + 1),
    };
  }

  return { combinator: " ", next: afterSpace };
}

function finishedChain(
  compounds: string[],
  combinators: string[],
  current: string,
): { compounds: string[]; combinators: string[] } {
  const compound = current.trim();

  return {
    compounds: compound.length > 0 ? [...compounds, compound] : compounds,
    combinators,
  };
}

function isCombinatorStart(character: string, current: string): boolean {
  if (isExplicitCombinator(character)) {
    return current.trim().length > 0;
  }

  return character === " " && current.trim().length > 0;
}

function isExplicitCombinator(character: string): boolean {
  return character === ">" || character === "+" || character === "~";
}

function skipSpaces(selector: string, index: number): number {
  if (index >= selector.length || selector.charAt(index) !== " ") {
    return index;
  }

  return skipSpaces(selector, index + 1);
}

function bracketDepth(character: string, depth: number): number {
  if (character === "[") {
    return depth + 1;
  }

  if (character === "]") {
    return depth - 1;
  }

  return depth;
}

function parseCompound(compound: string): CssCompound {
  return readCompound(compound, 0, emptyCompound());
}

function emptyCompound(): CssCompound {
  return {
    tag: undefined,
    id: undefined,
    classes: [],
    attributes: [],
    pseudoClasses: [],
    pseudoElement: undefined,
    universal: false,
  };
}

function readCompound(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  if (index >= compound.length) {
    return parsed;
  }

  return readCompoundToken(compound, index, parsed);
}

function readCompoundToken(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  const character = compound.charAt(index);

  if (character === "*") {
    return readCompound(compound, index + 1, { ...parsed, universal: true });
  }

  if (character === ".") {
    return readClass(compound, index, parsed);
  }

  if (character === "#") {
    return readId(compound, index, parsed);
  }

  if (character === "[") {
    return readAttribute(compound, index, parsed);
  }

  if (character === ":") {
    return readPseudo(compound, index, parsed);
  }

  return readTag(compound, index, parsed);
}

function readClass(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  const name = readIdentifier(compound, index + 1);

  return readCompound(compound, name.next, {
    ...parsed,
    classes: [...parsed.classes, name.value],
  });
}

function readId(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  const name = readIdentifier(compound, index + 1);

  return readCompound(compound, name.next, { ...parsed, id: name.value });
}

function readTag(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  const name = readIdentifier(compound, index);

  return readCompound(compound, name.next, { ...parsed, tag: name.value });
}

function readAttribute(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  const closeIndex = compound.indexOf("]", index);
  const body = compound.slice(index + 1, closeIndex);
  const attribute = attributeFrom(body);

  return readCompound(compound, closeIndex + 1, {
    ...parsed,
    attributes: [...parsed.attributes, attribute],
  });
}

function attributeFrom(body: string): CssAttribute {
  const equals = body.indexOf("=");

  if (equals < 0) {
    return { name: body.trim(), value: undefined };
  }

  return {
    name: body.slice(0, equals).trim(),
    value: unquote(body.slice(equals + 1).trim()),
  };
}

function unquote(value: string): string {
  if (quoted(value)) {
    return value.slice(1, -1);
  }

  return value;
}

function quoted(value: string): boolean {
  return (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  );
}

function readPseudo(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  if (compound.charAt(index + 1) === ":") {
    return readPseudoElement(compound, index, parsed);
  }

  const name = readIdentifier(compound, index + 1);

  return readCompound(compound, name.next, {
    ...parsed,
    pseudoClasses: [...parsed.pseudoClasses, name.value],
  });
}

function readPseudoElement(
  compound: string,
  index: number,
  parsed: CssCompound,
): CssCompound {
  const name = readIdentifier(compound, index + 2);

  return readCompound(compound, name.next, {
    ...parsed,
    pseudoElement: name.value,
  });
}

function readIdentifier(text: string, index: number): TextScan {
  return collectIdentifier(text, index, "");
}

function collectIdentifier(
  text: string,
  index: number,
  value: string,
): TextScan {
  if (index >= text.length || !identifierChar(text.charAt(index))) {
    return { value, next: index };
  }

  return collectIdentifier(text, index + 1, value + text.charAt(index));
}

function identifierChar(character: string): boolean {
  return /[A-Za-z0-9_-]/.test(character);
}

function chainSpecificity(compounds: CssCompound[]): Specificity {
  return compounds.reduce(
    (total, compound) => addSpecificity(total, compoundSpecificity(compound)),
    ZERO_SPECIFICITY,
  );
}

function compoundSpecificity(compound: CssCompound): Specificity {
  return {
    ids: compound.id === undefined ? 0 : 1,
    classes:
      compound.classes.length +
      compound.attributes.length +
      compound.pseudoClasses.length,
    types: typeSpecificity(compound),
  };
}

function typeSpecificity(compound: CssCompound): number {
  const tagCount = compound.tag === undefined ? 0 : 1;
  const pseudoCount = compound.pseudoElement === undefined ? 0 : 1;

  return tagCount + pseudoCount;
}

function addSpecificity(left: Specificity, right: Specificity): Specificity {
  return {
    ids: left.ids + right.ids,
    classes: left.classes + right.classes,
    types: left.types + right.types,
  };
}

function partHasEffectiveDeclaration(
  rules: CssRule[],
  query: CssSelector,
  expected: CssDeclaration,
): boolean {
  const winner = effectiveDeclaration(rules, query, expected.property);

  return (
    winner?.value === expected.value && winner.important === expected.important
  );
}

function effectiveDeclaration(
  rules: CssRule[],
  query: CssSelector,
  property: string,
): CascadeWinner | undefined {
  return rules.reduce<CascadeWinner | undefined>(
    (winner, rule) => winningDeclaration(winner, rule, query, property),
    undefined,
  );
}

function winningDeclaration(
  winner: CascadeWinner | undefined,
  rule: CssRule,
  query: CssSelector,
  property: string,
): CascadeWinner | undefined {
  const matching = rule.selectors.filter((selector) =>
    selectorMatches(selector, query),
  );

  if (matching.length === 0) {
    return winner;
  }

  const declaration = lastDeclaration(rule.declarations, property);

  if (!declaration) {
    return winner;
  }

  return cascadedWinner(winner, declaration, strongestSpecificity(matching));
}

function strongestSpecificity(selectors: CssSelector[]): Specificity {
  return selectors.reduce(
    (strongest, selector) =>
      compareSpecificity(selector.specificity, strongest) > 0
        ? selector.specificity
        : strongest,
    ZERO_SPECIFICITY,
  );
}

function lastDeclaration(
  declarations: CssDeclaration[],
  property: string,
): CssDeclaration | undefined {
  return declarations.findLast(
    (declaration) => declaration.property === property,
  );
}

function cascadedWinner(
  winner: CascadeWinner | undefined,
  declaration: CssDeclaration,
  specificity: Specificity,
): CascadeWinner {
  if (winner === undefined) {
    return winnerFrom(declaration, specificity);
  }

  if (challengerWins(winner, declaration, specificity)) {
    return winnerFrom(declaration, specificity);
  }

  return winner;
}

function winnerFrom(
  declaration: CssDeclaration,
  specificity: Specificity,
): CascadeWinner {
  return {
    value: declaration.value,
    important: declaration.important,
    specificity,
  };
}

function challengerWins(
  winner: CascadeWinner,
  declaration: CssDeclaration,
  specificity: Specificity,
): boolean {
  if (declaration.important !== winner.important) {
    return declaration.important;
  }

  return compareSpecificity(specificity, winner.specificity) >= 0;
}

function compareSpecificity(left: Specificity, right: Specificity): number {
  if (left.ids !== right.ids) {
    return left.ids - right.ids;
  }

  if (left.classes !== right.classes) {
    return left.classes - right.classes;
  }

  return left.types - right.types;
}

function selectorMatches(rule: CssSelector, query: CssSelector): boolean {
  if (rule.raw.startsWith("@") || query.raw.startsWith("@")) {
    return rule.raw === query.raw;
  }

  if (rule.compounds.length === 0 || query.compounds.length === 0) {
    return false;
  }

  return subjectsMatch(rule, query) && chainsCompatible(rule, query);
}

function subjectsMatch(rule: CssSelector, query: CssSelector): boolean {
  const ruleSubject = subjectOf(rule);
  const querySubject = subjectOf(query);

  return (
    subjectCovers(ruleSubject, querySubject) ||
    subjectRefines(ruleSubject, querySubject)
  );
}

function subjectCovers(rule: CssCompound, query: CssCompound): boolean {
  return constraintsSubset(rule, query);
}

function subjectRefines(rule: CssCompound, query: CssCompound): boolean {
  return constraintsSubset(query, rule);
}

function constraintsSubset(
  required: CssCompound,
  actual: CssCompound,
): boolean {
  if (rootAndHtml(required, actual)) {
    return true;
  }

  return (
    tagSubset(required, actual) &&
    idSubset(required, actual) &&
    classesSubset(required, actual) &&
    attributesSubset(required, actual) &&
    pseudoClassesSubset(required, actual) &&
    pseudoElementSubset(required, actual)
  );
}

function tagSubset(required: CssCompound, actual: CssCompound): boolean {
  if (required.tag === undefined || required.universal) {
    return true;
  }

  return required.tag === actual.tag;
}

function idSubset(required: CssCompound, actual: CssCompound): boolean {
  if (required.id === undefined) {
    return true;
  }

  return required.id === actual.id;
}

function classesSubset(required: CssCompound, actual: CssCompound): boolean {
  return required.classes.every((className) =>
    actual.classes.includes(className),
  );
}

function attributesSubset(required: CssCompound, actual: CssCompound): boolean {
  return required.attributes.every((attribute) =>
    attributePresent(attribute, actual.attributes),
  );
}

function attributePresent(
  attribute: CssAttribute,
  actual: CssAttribute[],
): boolean {
  const match = actual.find((other) => other.name === attribute.name);

  if (match === undefined) {
    return false;
  }

  return attributeValuesCompatible(attribute.value, match.value);
}

function pseudoClassesSubset(
  required: CssCompound,
  actual: CssCompound,
): boolean {
  return required.pseudoClasses.every((pseudoClass) =>
    actual.pseudoClasses.includes(pseudoClass),
  );
}

function pseudoElementSubset(
  required: CssCompound,
  actual: CssCompound,
): boolean {
  if (required.pseudoElement === undefined) {
    return true;
  }

  return required.pseudoElement === actual.pseudoElement;
}

function subjectOf(selector: CssSelector): CssCompound {
  return selector.compounds[selector.compounds.length - 1] as CssCompound;
}

function chainsCompatible(rule: CssSelector, query: CssSelector): boolean {
  if (query.compounds.length === 1 || rule.compounds.length === 1) {
    return true;
  }

  return sameCombinators(rule, query) && compoundsAlign(rule, query);
}

function sameCombinators(rule: CssSelector, query: CssSelector): boolean {
  return (
    rule.combinators.length === query.combinators.length &&
    rule.combinators.every(
      (combinator, index) => combinator === query.combinators[index],
    )
  );
}

function compoundsAlign(rule: CssSelector, query: CssSelector): boolean {
  return (
    rule.compounds.length === query.compounds.length &&
    rule.compounds.every((compound, index) =>
      compoundsRelated(compound, query.compounds[index] as CssCompound),
    )
  );
}

function compoundsRelated(left: CssCompound, right: CssCompound): boolean {
  return subjectCovers(left, right) || subjectRefines(left, right);
}

function rootAndHtml(left: CssCompound, right: CssCompound): boolean {
  return (
    (isRoot(left) && isHtmlSubject(right)) ||
    (isRoot(right) && isHtmlSubject(left))
  );
}

function isRoot(compound: CssCompound): boolean {
  return compound.pseudoClasses.includes("root");
}

function isHtmlSubject(compound: CssCompound): boolean {
  return compound.tag === "html" || isRoot(compound);
}

function attributeValuesCompatible(
  left: string | undefined,
  right: string | undefined,
): boolean {
  if (left === undefined || right === undefined) {
    return true;
  }

  return left === right;
}

function normalizeCss(css: string): string {
  return css.replaceAll(/\s+/g, " ");
}
