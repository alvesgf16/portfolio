import { fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  FILTER_HINT,
  hintTooltipIn,
  hintTriggerIn,
  hoverHint,
  renderFilterHint,
  unhoverHint,
} from "@/components/skills/filter-hint.harness";

describe("FilterHint", () => {
  it("keeps the hint in a hidden tooltip described by its trigger", () => {
    const container = renderFilterHint();

    expect(hintTooltipIn(container)).not.toBeVisible();
    expect(hintTriggerIn(container)).toHaveAccessibleDescription(FILTER_HINT);
  });

  it("toggles the tooltip on click and hides it on Escape", () => {
    const container = renderFilterHint();

    fireEvent.click(hintTriggerIn(container));
    expect(hintTooltipIn(container)).toBeVisible();

    fireEvent.keyDown(hintTriggerIn(container), { key: "Escape" });
    expect(hintTooltipIn(container)).not.toBeVisible();
  });

  it("shows the tooltip while a mouse hovers its trigger", () => {
    const container = renderFilterHint();

    hoverHint(container, "mouse");
    expect(hintTooltipIn(container)).toBeVisible();

    unhoverHint(container);
    expect(hintTooltipIn(container)).not.toBeVisible();
  });

  it("pins the tooltip when a hovering mouse clicks its trigger", () => {
    const container = renderFilterHint();

    hoverHint(container, "mouse");
    fireEvent.click(hintTriggerIn(container));
    unhoverHint(container);

    expect(hintTooltipIn(container)).toBeVisible();
  });

  it("ignores touch hover so a tap can open the tooltip", () => {
    const container = renderFilterHint();

    hoverHint(container, "touch");
    expect(hintTooltipIn(container)).not.toBeVisible();
  });
});
