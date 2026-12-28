import { describe, expect, it } from "vitest";

import { declares, printStylesheet } from "@/app/print-stylesheet.harness";

describe("print stylesheet", () => {
  const stylesheet = printStylesheet();

  it("hides navigation and screen-only controls", () => {
    expect(declares(stylesheet, "nav, .screen-only", "display: none")).toBe(
      true,
    );
  });

  it("sets a page margin and black text on white", () => {
    expect(declares(stylesheet, "@page", "margin: 0.7in")).toBe(true);
    expect(declares(stylesheet, ":root", "--color-text: #000000")).toBe(true);
    expect(declares(stylesheet, ":root", "--color-bg: #ffffff")).toBe(true);
    expect(declares(stylesheet, "body", "background: #ffffff")).toBe(true);
  });

  it("keeps headings with what follows and avoids splitting list items", () => {
    expect(declares(stylesheet, "h2.text-small", "break-after: avoid")).toBe(
      true,
    );
    expect(declares(stylesheet, "h3, header", "break-after: avoid")).toBe(true);
    expect(
      declares(stylesheet, ".bg-spotlight, header, li", "break-inside: avoid"),
    ).toBe(true);
  });

  it("prints links in black with an underline", () => {
    expect(declares(stylesheet, "a", "color: #000000")).toBe(true);
    expect(declares(stylesheet, "a", "text-decoration: underline")).toBe(true);
  });

  it("drops button fill and shadow", () => {
    expect(declares(stylesheet, "button", "background: transparent")).toBe(
      true,
    );
    expect(declares(stylesheet, "button", "box-shadow: none")).toBe(true);
  });
});
