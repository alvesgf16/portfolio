import { describe, expect, it } from "vitest";

import {
  disclosureToggle,
  expandedPanel,
  isPanelInaccessible,
  panelShell,
  renderDisclosure,
  toggleDisclosure,
} from "@/components/shared/bullets/disclosure.harness";

describe("Disclosure", () => {
  it("starts collapsed with More and aria-expanded false", () => {
    const container = renderDisclosure();
    const toggle = disclosureToggle(container, "More");

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(isPanelInaccessible(container)).toBe(true);
    expect(expandedPanel(container)).not.toBeVisible();
  });

  it("expands the panel when More is activated", () => {
    const container = renderDisclosure();

    toggleDisclosure(container);

    expect(isPanelInaccessible(container)).toBe(false);
    expect(expandedPanel(container)).toBeVisible();
    expect(disclosureToggle(container, "Less")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("collapses the panel when Less is activated", () => {
    const container = renderDisclosure();

    toggleDisclosure(container);
    toggleDisclosure(container);

    expect(isPanelInaccessible(container)).toBe(true);
    expect(expandedPanel(container)).not.toBeVisible();
    expect(disclosureToggle(container, "More")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("places the toggle before the panel in DOM for Tab order", () => {
    const container = renderDisclosure();
    const toggle = disclosureToggle(container, "More");
    const shell = panelShell(container);

    expect(shell).not.toBeNull();
    expect(
      toggle.compareDocumentPosition(shell as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("marks the toggle screen-only so print hides it", () => {
    const toggle = disclosureToggle(renderDisclosure(), "More");

    expect(toggle).toHaveClass("screen-only");
  });

  it("marks the panel and body for print styles", () => {
    const container = renderDisclosure();
    const shell = panelShell(container);

    expect(shell).toHaveClass("disclosure-panel");
    expect(container.querySelector(".disclosure-panel-body")).not.toBeNull();
  });

  it("uses a real button so keyboard can activate it", () => {
    const toggle = disclosureToggle(renderDisclosure(), "More");

    expect(toggle.tagName).toBe("BUTTON");
    expect(toggle).toHaveAttribute("type", "button");
  });

  it("animates grid rows and skips motion when reduced", () => {
    const shell = panelShell(renderDisclosure());

    expect(shell?.className).toContain("transition-[grid-template-rows]");
    expect(shell?.className).toContain("motion-reduce:transition-none");
  });
});
