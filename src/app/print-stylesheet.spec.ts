import { describe, expect, it } from "vitest";

import { declares, printStylesheet } from "@/app/print-stylesheet.harness";

describe("print stylesheet", () => {
  const stylesheet = printStylesheet();

  it("hides navigation, screen-only controls, and print-hidden skills", () => {
    expect(
      declares(stylesheet, "nav, .screen-only, .print-hidden", "display: none"),
    ).toBe(true);
  });

  it("hides the More and Less control in print", () => {
    expect(declares(stylesheet, ".screen-only", "display: none")).toBe(true);
  });

  it("shows print-only content in print", () => {
    expect(
      declares(stylesheet, ".print-only", "display: inline !important"),
    ).toBe(true);
  });

  it("shows collapsed disclosure panels in print", () => {
    expect(declares(stylesheet, ".disclosure-panel", "display: block")).toBe(
      true,
    );
    expect(
      declares(
        stylesheet,
        ".disclosure-panel-body",
        "visibility: visible !important",
      ),
    ).toBe(true);
    expect(
      declares(stylesheet, ".disclosure-panel-body", "overflow: visible"),
    ).toBe(true);
  });

  it("sets a page margin and black text on white", () => {
    expect(declares(stylesheet, "@page", "margin: 0.7in")).toBe(true);
    expect(declares(stylesheet, ":root", "--color-text: #000000")).toBe(true);
    expect(declares(stylesheet, ":root", "--color-bg: #ffffff")).toBe(true);
    expect(declares(stylesheet, "body", "background: #ffffff")).toBe(true);
  });

  it("prints skill badges in black on white", () => {
    expect(declares(stylesheet, ":root", "--badge-languages-bg: #ffffff")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-languages-fg: #000000")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-frontend-bg: #ffffff")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-frontend-fg: #000000")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-backend-bg: #ffffff")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-backend-fg: #000000")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-platforms-bg: #ffffff")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-platforms-fg: #000000")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-practices-bg: #ffffff")).toBe(
      true,
    );
    expect(declares(stylesheet, ":root", "--badge-practices-fg: #000000")).toBe(
      true,
    );
  });

  it("ignores the same declarations when they sit outside @media print", () => {
    const leaked = stylesheet.replace("@media print", "@media screen");

    expect(
      declares(leaked, "nav, .screen-only, .print-hidden", "display: none"),
    ).toBe(false);
    expect(declares(leaked, "body", "background: #ffffff")).toBe(false);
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

  it("prints pressed skill badges as plain chips", () => {
    expect(
      declares(
        stylesheet,
        'button[type="button"][aria-pressed="true"]',
        "font-weight: inherit",
      ),
    ).toBe(true);
    expect(
      declares(
        stylesheet,
        'button[type="button"][aria-pressed="true"]',
        "box-shadow: none",
      ),
    ).toBe(true);
  });

  it("fails when a later print rule overrides a checked declaration", () => {
    const overridden = `${stylesheet}
@media print {
  nav, .screen-only, .print-hidden {
    display: block;
  }

  button[type="button"][aria-pressed="true"] {
    font-weight: 600;
    box-shadow: 0 0 0 2px #000000;
  }
}`;

    expect(
      declares(overridden, "nav, .screen-only, .print-hidden", "display: none"),
    ).toBe(false);
    expect(
      declares(
        overridden,
        'button[type="button"][aria-pressed="true"]',
        "font-weight: inherit",
      ),
    ).toBe(false);
    expect(
      declares(
        overridden,
        'button[type="button"][aria-pressed="true"]',
        "box-shadow: none",
      ),
    ).toBe(false);
  });

  it("fails when a later print rule overrides one selector from a list", () => {
    const overridden = `${stylesheet}
@media print {
  .print-hidden {
    display: block;
  }
}`;

    expect(
      declares(overridden, "nav, .screen-only, .print-hidden", "display: none"),
    ).toBe(false);
  });

  it("fails when a more-specific print rule hides disclosure panels", () => {
    const overridden = `${stylesheet}
@media print {
  .disclosure-panel.order-1 {
    display: none;
  }
}`;

    expect(declares(overridden, ".disclosure-panel", "display: block")).toBe(
      false,
    );
  });

  it("fails when disclosure body visibility is not important", () => {
    const weakened = stylesheet.replace(
      "visibility: visible !important",
      "visibility: visible",
    );

    expect(
      declares(
        weakened,
        ".disclosure-panel-body",
        "visibility: visible !important",
      ),
    ).toBe(false);
  });

  it("keeps a more-specific print declaration over a later weaker rule", () => {
    const weakerLater = `${stylesheet}
@media print {
  button {
    font-weight: 600;
  }
}`;

    expect(
      declares(
        weakerLater,
        'button[type="button"][aria-pressed="true"]',
        "font-weight: inherit",
      ),
    ).toBe(true);
  });
});
