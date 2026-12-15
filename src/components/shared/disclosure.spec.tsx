import { describe, expect, it } from "vitest";

import {
  disclosureToggle,
  expandedPanel,
  isPanelInaccessible,
  panelShell,
  renderDisclosure,
  toggleDisclosure,
} from "@/components/shared/disclosure.harness";

describe("Disclosure", () => {
  it("starts collapsed with More and aria-expanded false", () => {
    const container = renderDisclosure();
    const toggle = disclosureToggle(container);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveTextContent("More");
    expect(isPanelInaccessible(container)).toBe(true);
  });

  it("expands the panel when More is activated", () => {
    const container = renderDisclosure();

    toggleDisclosure(container);

    expect(isPanelInaccessible(container)).toBe(false);
    expect(expandedPanel(container)).toBeInTheDocument();
    expect(disclosureToggle(container)).toHaveTextContent("Less");
    expect(disclosureToggle(container)).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("collapses the panel when Less is activated", () => {
    const container = renderDisclosure();

    toggleDisclosure(container);
    toggleDisclosure(container);

    expect(isPanelInaccessible(container)).toBe(true);
    expect(disclosureToggle(container).getAttribute("aria-expanded")).toBe(
      "false",
    );
    expect(disclosureToggle(container).textContent).toBe("More");
  });

  it("uses a real button so keyboard can activate it", () => {
    const toggle = disclosureToggle(renderDisclosure());

    expect(toggle.tagName).toBe("BUTTON");
    expect(toggle).toHaveAttribute("type", "button");
  });

  it("animates grid rows and skips motion when reduced", () => {
    const shell = panelShell(renderDisclosure());

    expect(shell?.className).toContain("transition-[grid-template-rows]");
    expect(shell?.className).toContain("motion-reduce:transition-none");
  });
});
