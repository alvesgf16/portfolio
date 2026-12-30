import { render, within } from "@testing-library/react";
import postcss, {
  type AtRule,
  type ChildNode,
  type Declaration,
  type Rule,
} from "postcss";

import { resume } from "@/content/resume/resume";

import Home from "@/app/page";

type PrintDeclaration = {
  property: string;
  value: string;
  text: string;
};

type PrintRule = {
  selectors: string[];
  declarations: PrintDeclaration[];
};

type PhonePrintStyling = {
  header: string[];
  footer: string[];
  riskyAround: string[];
  hiddenByMarkup: string[];
};

type DisclosurePrintStyling = {
  panels: string[][];
  bodies: string[][];
  riskyAround: string[];
  hiddenByMarkup: string[];
};

type SafeValue = (value: string) => boolean;

type MarkupChange = (container: HTMLElement) => void;

// Markup that browsers keep out of the rendered page by default.
const HIDING_MARKUP = [
  "[hidden]",
  "[popover]",
  "dialog:not([open])",
  "details:not([open])",
  "datalist, noscript, template, rp, area, base, link, meta, param, script, style, title",
].join(", ");

const GROUPING_AT_RULES = new Set(["media", "supports", "layer", "container"]);
const TYPED_MEDIA_QUERY =
  /^(?:(not|only)\s+)?([a-z][\w-]*)(\s+and\s*\([\s\S]*\))?$/;
const PRINT_MEDIA_TYPES = new Set(["print", "all"]);

const anyValue: SafeValue = () => true;
const positiveLength: SafeValue = (value) =>
  /^\d*\.?\d+(px|pt|em|rem|in|cm|mm|%)?$/.test(value) &&
  Number.parseFloat(value) > 0;
const nonNegativeLengths: SafeValue = (value) =>
  value
    .split(/\s+/)
    .every((part) => /^(auto|\d*\.?\d+(px|pt|em|rem|in|cm|mm|%)?)$/.test(part));
const opaqueColor: SafeValue = (value) =>
  /^(#([0-9a-f]{3}|[0-9a-f]{6})|black|inherit|currentcolor)$/i.test(value) &&
  !/^#(fff|ffffff)$/i.test(value);

// Surrounding elements may only use declarations known to keep content visible.
const safeAround: [RegExp, SafeValue][] = [
  [/^--/, anyValue],
  [
    /^(color-scheme|scroll-padding-top|scroll-behavior|background|background-color|border(-[a-z-]+)?|box-shadow|outline(-[a-z-]+)?)$/,
    anyValue,
  ],
  [
    /^((page-)?break-(before|after|inside)|orphans|widows|(-webkit-)?print-color-adjust)$/,
    anyValue,
  ],
  [
    /^(font-family|font-weight|font-style|text-align|text-transform|text-decoration(-[a-z-]+)?|list-style(-[a-z-]+)?|overflow-wrap)$/,
    anyValue,
  ],
  [/^(padding|margin)(-[a-z-]+)?$|^(row-|column-)?gap$/, nonNegativeLengths],
  [/^color$/, opaqueColor],
  [/^(font-size|line-height)$/, positiveLength],
  [/^max-width$/, (value) => value === "none" || positiveLength(value)],
];

export function phonePrintStyling(
  stylesheet: string,
  changeMarkup?: MarkupChange,
): PhonePrintStyling {
  return withHome(stylesheet, changeMarkup, (container, rules) => {
    const header = phoneIn(container, "header");
    const footer = phoneIn(container, "footer");

    return {
      header: declarationTextsOn(header, rules),
      footer: declarationTextsOn(footer, rules),
      riskyAround: riskyDeclarationsOn(
        [header, footer].flatMap(ancestorsOf),
        rules,
      ),
      hiddenByMarkup: hiddenByMarkupIn([header, footer].flatMap(pathThrough)),
    };
  });
}

export function disclosurePrintStyling(
  stylesheet: string,
  changeMarkup?: MarkupChange,
): DisclosurePrintStyling {
  return withHome(stylesheet, changeMarkup, (container, rules) => {
    const panels = collapsedPanelsIn(container);
    const bodies = panels.map(bodyOf);
    const declarationsOn = (element: Element) =>
      declarationTextsOn(element, rules);
    const around = [
      ...panels.flatMap(ancestorsOf),
      ...bodies.flatMap(descendantsOf),
    ];

    return {
      panels: distinctLists(panels.map(declarationsOn)),
      bodies: distinctLists(bodies.map(declarationsOn)),
      riskyAround: riskyDeclarationsOn(around, rules),
      hiddenByMarkup: hiddenByMarkupIn(panels.flatMap(pathThrough)),
    };
  });
}

export function hidePhoneMarkup(container: HTMLElement) {
  phoneIn(container, "header").setAttribute("hidden", "");
  phoneIn(container, "footer").parentElement?.setAttribute("popover", "");
}

export function hideDisclosureMarkup(container: HTMLElement) {
  const [panel] = collapsedPanelsIn(container) as [Element];

  panel.setAttribute("hidden", "until-found");
  descendantsOf(bodyOf(panel)).at(-1)?.setAttribute("hidden", "");
  container.querySelector("main")?.setAttribute("popover", "");
}

function withHome<Styling>(
  stylesheet: string,
  changeMarkup: MarkupChange | undefined,
  stylingOf: (container: HTMLElement, rules: PrintRule[]) => Styling,
): Styling {
  const rules = rulesThatMayApplyInPrint(postcss.parse(stylesheet).nodes);
  const { container, unmount } = render(<Home />);

  try {
    changeMarkup?.(container);

    return stylingOf(container, rules);
  } finally {
    unmount();
  }
}

function rulesThatMayApplyInPrint(nodes: ChildNode[]): PrintRule[] {
  return nodes.flatMap(rulesFromNode);
}

function rulesFromNode(node: ChildNode): PrintRule[] {
  if (node.type === "comment") {
    return [];
  }

  if (node.type === "rule") {
    return [printRuleFrom(node)];
  }

  if (node.type === "atrule") {
    return rulesFromAtRule(node);
  }

  throw new Error(`Unsupported top-level CSS: ${node.toString()}`);
}

function rulesFromAtRule(atRule: AtRule): PrintRule[] {
  const name = atRule.name.toLowerCase();

  if (name === "page" || neverAppliesInPrint(atRule)) {
    return [];
  }

  if (GROUPING_AT_RULES.has(name)) {
    return rulesThatMayApplyInPrint(atRule.nodes ?? []);
  }

  throw new Error(`Unsupported at-rule in print stylesheet: @${atRule.name}`);
}

function neverAppliesInPrint(atRule: AtRule): boolean {
  return (
    atRule.name.toLowerCase() === "media" &&
    !atRule.params.split(",").some(mediaQueryMayApplyInPrint)
  );
}

// Queries without a media type, or in a shape not parsed here, may apply.
function mediaQueryMayApplyInPrint(query: string): boolean {
  const typed = TYPED_MEDIA_QUERY.exec(query.trim().toLowerCase());

  if (typed === null) {
    return true;
  }

  const [, modifier, mediaType = "", conditions] = typed;
  const includesPrint = PRINT_MEDIA_TYPES.has(mediaType);

  if (modifier === "not") {
    return !includesPrint || conditions !== undefined;
  }

  return includesPrint;
}

function printRuleFrom(rule: Rule): PrintRule {
  return {
    selectors: rule.selectors,
    declarations: rule.nodes.flatMap(declarationsFromNode),
  };
}

function declarationsFromNode(node: ChildNode): PrintDeclaration[] {
  if (node.type === "comment") {
    return [];
  }

  if (node.type === "decl") {
    return [printDeclarationFrom(node)];
  }

  throw new Error(`Unsupported nested CSS: ${node.toString()}`);
}

function printDeclarationFrom(declaration: Declaration): PrintDeclaration {
  const property = declaration.prop.startsWith("--")
    ? declaration.prop
    : declaration.prop.toLowerCase();
  const value = declaration.value;
  const importance = declaration.important ? " !important" : "";

  return { property, value, text: `${property}: ${value}${importance}` };
}

function phoneIn(container: HTMLElement, landmark: string): HTMLElement {
  const region = container.querySelector<HTMLElement>(landmark);

  if (region === null) {
    throw new Error(`Home page has no <${landmark}>`);
  }

  return within(region).getByText(resume.contact.phone);
}

function collapsedPanelsIn(container: HTMLElement): Element[] {
  const toggles = [
    ...container.querySelectorAll('button[aria-expanded="false"]'),
  ];

  if (toggles.length === 0) {
    throw new Error("Home page has no collapsed disclosure");
  }

  return toggles.map((toggle) =>
    required(toggle.nextElementSibling, "disclosure panel"),
  );
}

function bodyOf(panel: Element): Element {
  const body = required(panel.firstElementChild, "disclosure body");

  if (panel.children.length !== 1 || body.children.length === 0) {
    throw new Error("Disclosure panel must hold one non-empty body");
  }

  return body;
}

function required(element: Element | null, label: string): Element {
  if (element === null) {
    throw new Error(`Missing ${label}`);
  }

  return element;
}

function ancestorsOf(element: Element): Element[] {
  const parent = element.parentElement;

  return parent === null ? [] : [parent, ...ancestorsOf(parent)];
}

function descendantsOf(element: Element): Element[] {
  return [...element.querySelectorAll("*")];
}

function pathThrough(element: Element): Element[] {
  return [...ancestorsOf(element), element, ...descendantsOf(element)];
}

function hiddenByMarkupIn(elements: Element[]): string[] {
  const isHidden = (element: Element) => element.matches(HIDING_MARKUP);
  const describe = (element: Element) =>
    ["hidden", "popover"]
      .filter((name) => element.hasAttribute(name))
      .reduce((label, name) => `${label}[${name}]`, element.localName);

  return [...new Set(elements)].filter(isHidden).map(describe);
}

function declarationTextsOn(element: Element, rules: PrintRule[]): string[] {
  return declarationsOn(element, rules).map(({ text }) => text);
}

function declarationsOn(
  element: Element,
  rules: PrintRule[],
): PrintDeclaration[] {
  const matches = (selector: string) => element.matches(selector);
  const fromRules = rules
    .filter(({ selectors }) => selectors.some(matches))
    .flatMap(({ declarations }) => declarations);

  return [...fromRules, ...inlineDeclarationsOn(element)];
}

function inlineDeclarationsOn(element: Element): PrintDeclaration[] {
  const inline = element.getAttribute("style") ?? "";

  return postcss.parse(inline).nodes.flatMap(declarationsFromNode);
}

function riskyDeclarationsOn(
  elements: Element[],
  rules: PrintRule[],
): string[] {
  const isRisky = (declaration: PrintDeclaration) =>
    !keepsContentVisible(declaration);
  const risky = [...new Set(elements)]
    .flatMap((element) => declarationsOn(element, rules))
    .filter(isRisky)
    .map(({ text }) => text);

  return [...new Set(risky)];
}

function keepsContentVisible({ property, value }: PrintDeclaration): boolean {
  return safeAround.some(
    ([properties, isSafe]) => properties.test(property) && isSafe(value),
  );
}

function distinctLists(lists: string[][]): string[][] {
  return [...new Set(lists.map((list) => JSON.stringify(list)))].map(
    (list) => JSON.parse(list) as string[],
  );
}
