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

  it("opens the browser print dialog once per click", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    const container = renderPrintButton();

    expect(print).not.toHaveBeenCalled();

    clickPrintButton(container);

    expect(print).toHaveBeenCalledOnce();

    clickPrintButton(container);

    expect(print).toHaveBeenCalledTimes(2);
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
