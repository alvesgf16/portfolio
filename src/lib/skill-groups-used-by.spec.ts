import { describe, expect, it } from "vitest";

import {
  frontEndGroup,
  labelsAndSkillsOf,
  languagesGroup,
  practicesGroup,
  reactEntry,
  supabaseEntry,
} from "@/lib/skill-filter.harness";
import { skillGroupsUsedBy } from "@/lib/skill-groups-used-by";

describe("skillGroupsUsedBy", () => {
  it("keeps only skills some entry lists as a technology", () => {
    const groups = skillGroupsUsedBy(
      [languagesGroup, frontEndGroup],
      [reactEntry, supabaseEntry],
    );

    expect(labelsAndSkillsOf(groups)).toEqual([
      { label: "Languages", skills: ["TypeScript"] },
      { label: "Front-end", skills: ["React", "Supabase"] },
    ]);
  });

  it("drops groups left without any used skill", () => {
    const groups = skillGroupsUsedBy(
      [languagesGroup, practicesGroup],
      [reactEntry],
    );

    expect(labelsAndSkillsOf(groups)).toEqual([
      { label: "Languages", skills: ["TypeScript"] },
    ]);
  });
});
