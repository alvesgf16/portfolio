import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clickPrintButton,
  printButton,
  renderPrintButton,
} from "@/components/hero/print-button.harness";

describe("PrintButton", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens the browser print dialog", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    const container = renderPrintButton();

    clickPrintButton(container);

    expect(print).toHaveBeenCalledOnce();
  });

  it("marks the button screen-only so print hides it", () => {
    const container = renderPrintButton();

    expect(printButton(container)).toHaveClass("screen-only");
  });

  it("uses a real button so keyboard can activate it", () => {
    const button = printButton(renderPrintButton());

    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
  });
});
