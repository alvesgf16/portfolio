import { fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  FILTER_HINT,
  hintTooltipIn,
  hintTriggerIn,
  hoverHint,
  hoverHintTooltip,
  pressEscape,
  renderFilterHint,
  unhoverHint,
  unhoverHintTooltip,
} from "@/components/skills/filter-hint.harness";

describe("FilterHint", () => {
  it("keeps the hint in a hidden tooltip described by its trigger", () => {
    const container = renderFilterHint();

    expect(hintTooltipIn(container)).not.toBeVisible();
    expect(hintTriggerIn(container)).toHaveAccessibleDescription(FILTER_HINT);
  });

  it("toggles the tooltip on click", () => {
    const container = renderFilterHint();

    fireEvent.click(hintTriggerIn(container));
    expect(hintTooltipIn(container)).toBeVisible();

    fireEvent.click(hintTriggerIn(container));
    expect(hintTooltipIn(container)).not.toBeVisible();
  });

  it("hides a click-opened tooltip on Escape", () => {
    const container = renderFilterHint();

    fireEvent.click(hintTriggerIn(container));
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

  it("keeps a hover-opened tooltip visible while the pointer is over it", () => {
    const container = renderFilterHint();

    hoverHint(container, "mouse");
    hoverHintTooltip(container);

    expect(hintTooltipIn(container)).toBeVisible();

    unhoverHintTooltip(container);
    expect(hintTooltipIn(container)).not.toBeVisible();
  });

  it("hides a hover-opened tooltip on Escape without focusing the trigger", () => {
    const container = renderFilterHint();

    hoverHint(container, "mouse");
    pressEscape();

    expect(hintTooltipIn(container)).not.toBeVisible();
  });

  it("pins the tooltip when a hovering mouse clicks its trigger", () => {
    const container = renderFilterHint();

    hoverHint(container, "mouse");
    fireEvent.click(hintTriggerIn(container));
    unhoverHint(container);

    expect(hintTooltipIn(container)).toBeVisible();
  });

  it("ignores touch hover and opens the tooltip on tap", () => {
    const container = renderFilterHint();

    hoverHint(container, "touch");
    expect(hintTooltipIn(container)).not.toBeVisible();

    fireEvent.click(hintTriggerIn(container));
    expect(hintTooltipIn(container)).toBeVisible();
  });
});
