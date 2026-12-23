import { describe, expect, it } from "vitest";

import {
  clearButtonIn,
  clickClear,
  FILTER_HINT,
  renderSkillFilterControls,
  SELECTABLE_SKILL,
  toggleSkill,
} from "@/components/skills/skill-filter-controls.harness";

describe("SkillFilterControls", () => {
  it("explains what the skill filters do", () => {
    const container = renderSkillFilterControls();

    expect(container).toHaveTextContent(FILTER_HINT);
  });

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
});
