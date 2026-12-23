import { describe, expect, it } from "vitest";

import {
  clickSkill,
  groupHeadings,
  languagesFixture,
  practicesFixture,
  pressedSkills,
  renderSkillFilterBar,
} from "@/components/skills/skill-filter-bar.harness";

describe("SkillFilterBar", () => {
  it("shows every skill group at once", () => {
    const container = renderSkillFilterBar();

    expect(groupHeadings(container)).toEqual([
      languagesFixture.label,
      practicesFixture.label,
    ]);
  });

  it("starts with no skill selected", () => {
    const container = renderSkillFilterBar();

    expect(pressedSkills(container)).toEqual([]);
  });

  it("selects several skills across groups", () => {
    const container = renderSkillFilterBar();

    clickSkill(container, "TypeScript");
    clickSkill(container, "Debugging");

    expect(pressedSkills(container)).toEqual(["TypeScript", "Debugging"]);
  });

  it("deselects a skill on a second click", () => {
    const container = renderSkillFilterBar();

    clickSkill(container, "TypeScript");
    clickSkill(container, "TypeScript");

    expect(pressedSkills(container)).toEqual([]);
  });

  it("renders nothing for an empty payload", () => {
    const container = renderSkillFilterBar([]);

    expect(container).toBeEmptyDOMElement();
  });
});
