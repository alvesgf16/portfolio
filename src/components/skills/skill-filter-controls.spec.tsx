import { fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  clearButtonIn,
  clickClear,
  FILTER_HINT,
  hintTooltipIn,
  hintTriggerIn,
  hoverHint,
  renderSkillFilterControls,
  SELECTABLE_SKILL,
  toggleSkill,
  unhoverHint,
} from "@/components/skills/skill-filter-controls.harness";

describe("SkillFilterControls", () => {
  it("shows no clear control without a selection", () => {
    const container = renderSkillFilterControls();

    expect(clearButtonIn(container)).not.toBeInTheDocument();
  });

  it("clears the selection and hides the clear control", () => {
    const container = renderSkillFilterControls();

    toggleSkill(container, SELECTABLE_SKILL);
    clickClear(container);

    expect(clearButtonIn(container)).not.toBeInTheDocument();
  });

  it("keeps the filter hint in a tooltip described by its trigger", () => {
    const container = renderSkillFilterControls();

    expect(hintTooltipIn(container)).not.toBeVisible();
    expect(hintTriggerIn(container)).toHaveAccessibleDescription(FILTER_HINT);
  });

  it("toggles the hint tooltip on click and hides it on Escape", () => {
    const container = renderSkillFilterControls();

    fireEvent.click(hintTriggerIn(container));
    expect(hintTooltipIn(container)).toBeVisible();

    fireEvent.keyDown(hintTriggerIn(container), { key: "Escape" });
    expect(hintTooltipIn(container)).not.toBeVisible();
  });

  it("shows the hint tooltip while a mouse hovers its trigger", () => {
    const container = renderSkillFilterControls();

    hoverHint(container, "mouse");
    expect(hintTooltipIn(container)).toBeVisible();

    unhoverHint(container);
    expect(hintTooltipIn(container)).not.toBeVisible();
  });

  it("pins the hint tooltip when a hovering mouse clicks its trigger", () => {
    const container = renderSkillFilterControls();

    hoverHint(container, "mouse");
    fireEvent.click(hintTriggerIn(container));
    unhoverHint(container);

    expect(hintTooltipIn(container)).toBeVisible();
  });

  it("ignores touch hover so a tap can open the hint tooltip", () => {
    const container = renderSkillFilterControls();

    hoverHint(container, "touch");
    expect(hintTooltipIn(container)).not.toBeVisible();
  });
});
