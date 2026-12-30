import "@testing-library/jest-dom/vitest";

import { readFileSync } from "node:fs";
import path from "node:path";

// jsdom skips imported CSS; visibility assertions need the screen media rules.
const printStylesheet = document.createElement("style");

printStylesheet.textContent = readFileSync(
  path.join(import.meta.dirname, "src/app/print.css"),
  "utf8",
);
document.head.append(printStylesheet);

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe(): void {}

    unobserve(): void {}

    disconnect(): void {}
  } as typeof ResizeObserver;
}
