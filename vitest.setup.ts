import "@testing-library/jest-dom/vitest";

import { readFileSync } from "node:fs";
import path from "node:path";

import tailwindcss from "@tailwindcss/postcss";
import postcss from "postcss";

// jsdom skips imported CSS; visibility assertions need the screen media rules.
const printStylesheet = document.createElement("style");

printStylesheet.textContent = readFileSync(
  path.join(import.meta.dirname, "src/app/print.css"),
  "utf8",
);
document.head.append(printStylesheet);

const compiledScreenCss = await compiledGlobalsCss();

appendStylesheet(compiledScreenCss);
// jsdom has no :hover; the stand-in stylesheet maps those selectors to data-hovered.
appendStylesheet(compiledScreenCss.replaceAll(":hover", "[data-hovered]"));

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe(): void {}

    unobserve(): void {}

    disconnect(): void {}
  } as typeof ResizeObserver;
}

async function compiledGlobalsCss(): Promise<string> {
  const globalsPath = path.join(import.meta.dirname, "src/app/globals.css");
  const source = readFileSync(globalsPath, "utf8");
  const result = await postcss([tailwindcss()]).process(source, {
    from: globalsPath,
  });

  return result.css;
}

function appendStylesheet(css: string): void {
  const stylesheet = document.createElement("style");

  stylesheet.textContent = css;
  document.head.append(stylesheet);
}
