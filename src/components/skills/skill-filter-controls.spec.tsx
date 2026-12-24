import { describe, expect, it } from "vitest";

import { hintTriggerIn } from "@/components/skills/filter-hint.harness";
import {
  clearButtonIn,
  clearSkills,
  renderSkillFilterControls,
  toggleSkill,
} from "@/components/skills/skill-filter.harness";
import { pressedSkills } from "@/components/skills/skill-groups-list.harness";

const skills = ["TypeScript", "React"];

describe("SkillFilterControls", () => {
  it("shows the filter hint and no clear control without a selection", () => {
    const container = renderSkillFilterControls(skills);

    expect(hintTriggerIn(container)).toBeInTheDocument();
    expect(clearButtonIn(container)).not.toBeInTheDocument();
  });

  it("shows the clear control once a skill is selected", () => {
    const container = renderSkillFilterControls(skills);

    toggleSkill(container, "React");

    expect(clearButtonIn(container)).toBeInTheDocument();
  });

  it("clears every selected skill and hides the clear control", () => {
    const container = renderSkillFilterControls(skills);

    toggleSkill(container, "TypeScript");
    toggleSkill(container, "React");
    clearSkills(container);

    expect(pressedSkills(container)).toEqual([]);
    expect(clearButtonIn(container)).not.toBeInTheDocument();
  });
});
