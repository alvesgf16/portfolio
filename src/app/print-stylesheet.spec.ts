import { describe, expect, it } from "vitest";

import { declares, printStylesheet } from "@/app/print-stylesheet.harness";
import {
  disclosurePrintStyling,
  hideDisclosureMarkup,
  hidePhoneMarkup,
  phonePrintStyling,
} from "@/app/print-visibility.harness";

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

  it("keeps the phone number visible in print", () => {
    expect(phonePrintStyling(stylesheet)).toEqual({
      header: [],
      footer: [],
      riskyAround: [],
      hiddenByMarkup: [],
    });
  });

  it("shows collapsed disclosure panels in print", () => {
    expect(disclosurePrintStyling(stylesheet)).toEqual({
      panels: [["display: block"]],
      bodies: [["overflow: visible"]],
      riskyAround: [],
      hiddenByMarkup: [],
    });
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

  it("keeps a current-colour border on printed skill badges", () => {
    expect(
      declares(
        stylesheet,
        "button[aria-pressed]",
        "border: 1px solid currentColor",
      ),
    ).toBe(true);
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

  it("catches any print declaration that targets the phone number", () => {
    const hidden = `${stylesheet}
@media print {
  .print-only {
    visibility: hidden;
  }

  span {
    display: none !important;
  }

  a + span {
    opacity: 0;
  }
}`;

    const injected = [
      "visibility: hidden",
      "display: none !important",
      "opacity: 0",
    ];

    expect(phonePrintStyling(hidden)).toEqual({
      header: injected,
      footer: injected,
      riskyAround: [],
      hiddenByMarkup: [],
    });
  });

  it("catches any print declaration that targets collapsed disclosures", () => {
    const hidden = `${stylesheet}
@media print {
  [inert] {
    visibility: collapse;
  }

  .disclosure-panel-body {
    display: none;
  }
}`;

    expect(disclosurePrintStyling(hidden)).toEqual({
      panels: [["display: block", "visibility: collapse"]],
      bodies: [["overflow: visible", "display: none"]],
      riskyAround: [],
      hiddenByMarkup: [],
    });
  });

  it("catches screen rules that escape @media screen", () => {
    const unscoped = stylesheet.replace(
      /@media screen \{([\s\S]*?\})\s*\}/,
      "$1",
    );
    const allMedia = stylesheet.replace("@media screen", "@media all");
    const escapedPhone = {
      header: ["display: none"],
      footer: ["display: none"],
      riskyAround: [],
      hiddenByMarkup: [],
    };
    const escapedDisclosure = {
      panels: [["display: block"]],
      bodies: [["visibility: hidden", "overflow: visible"]],
      riskyAround: [],
      hiddenByMarkup: [],
    };

    expect(phonePrintStyling(unscoped)).toEqual(escapedPhone);
    expect(phonePrintStyling(allMedia)).toEqual(escapedPhone);
    expect(disclosurePrintStyling(unscoped)).toEqual(escapedDisclosure);
    expect(disclosurePrintStyling(allMedia)).toEqual(escapedDisclosure);
  });

  it("ignores media queries that cannot apply in print", () => {
    const excluded = `${stylesheet}
@media screen and (min-width: 40em) {
  .print-only, .disclosure-panel-body { opacity: 0; }
}
@media only screen {
  .print-only, .disclosure-panel-body { opacity: 0; }
}
@media not print {
  .print-only, .disclosure-panel-body { opacity: 0; }
}
@media not all {
  .print-only, .disclosure-panel-body { opacity: 0; }
}
@media screen, not print {
  .print-only, .disclosure-panel-body { opacity: 0; }
}`;

    expect(phonePrintStyling(excluded)).toEqual({
      header: [],
      footer: [],
      riskyAround: [],
      hiddenByMarkup: [],
    });
    expect(disclosurePrintStyling(excluded)).toEqual({
      panels: [["display: block"]],
      bodies: [["overflow: visible"]],
      riskyAround: [],
      hiddenByMarkup: [],
    });
  });

  it("catches rules in media queries that may apply in print", () => {
    const included = `${stylesheet}
@media print and (orientation: portrait) {
  .print-only, .disclosure-panel-body { opacity: 0.1; }
}
@media not screen {
  .print-only, .disclosure-panel-body { opacity: 0.2; }
}
@media not print and (color) {
  .print-only, .disclosure-panel-body { opacity: 0.3; }
}
@media screen, print {
  .print-only, .disclosure-panel-body { opacity: 0.4; }
}
@media (min-width: 40em) {
  .print-only, .disclosure-panel-body { opacity: 0.5; }
}`;
    const injected = [0.1, 0.2, 0.3, 0.4, 0.5].map(
      (opacity) => `opacity: ${opacity}`,
    );

    expect(phonePrintStyling(included)).toEqual({
      header: injected,
      footer: injected,
      riskyAround: [],
      hiddenByMarkup: [],
    });
    expect(disclosurePrintStyling(included)).toEqual({
      panels: [["display: block"]],
      bodies: [["overflow: visible", ...injected]],
      riskyAround: [],
      hiddenByMarkup: [],
    });
  });

  it("catches hiding declarations around printed content", () => {
    const hidden = `${stylesheet}
@media print {
  header {
    display: none;
  }

  footer {
    visibility: hidden;
  }

  main {
    content-visibility: hidden;
  }

  ul {
    opacity: 0;
  }
}`;

    expect(phonePrintStyling(hidden)).toEqual({
      header: [],
      footer: [],
      riskyAround: ["display: none", "visibility: hidden"],
      hiddenByMarkup: [],
    });
    expect(disclosurePrintStyling(hidden)).toEqual({
      panels: [["display: block"]],
      bodies: [["overflow: visible"]],
      riskyAround: ["content-visibility: hidden", "opacity: 0"],
      hiddenByMarkup: [],
    });
  });

  it("catches markup that hides printed content", () => {
    expect(phonePrintStyling(stylesheet, hidePhoneMarkup)).toEqual({
      header: [],
      footer: [],
      riskyAround: [],
      hiddenByMarkup: ["span[hidden]", "p[popover]"],
    });
    expect(disclosurePrintStyling(stylesheet, hideDisclosureMarkup)).toEqual({
      panels: [["display: block"]],
      bodies: [["overflow: visible"]],
      riskyAround: [],
      hiddenByMarkup: ["main[popover]", "div[hidden]", "li[hidden]"],
    });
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
