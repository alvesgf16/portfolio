import { readFileSync } from "node:fs";
import path from "node:path";

const PRINT_MEDIA_OPEN = "@media print {";

export function printStylesheet(): string {
  return readFileSync(path.join(process.cwd(), "src/app/print.css"), "utf8");
}

export function declares(
  stylesheet: string,
  selector: string,
  declaration: string,
): boolean {
  return printMediaBodies(stylesheet).some((body) =>
    bodyDeclares(body, selector, declaration),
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

function bodyDeclares(
  body: string,
  selector: string,
  declaration: string,
): boolean {
  const needle = `${normalizeCss(selector)} {`;
  const start = body.indexOf(needle);

  if (start < 0) {
    return false;
  }

  return body.slice(start, body.indexOf("}", start)).includes(declaration);
}

function normalizeCss(css: string): string {
  return css.replaceAll(/\s+/g, " ");
}
