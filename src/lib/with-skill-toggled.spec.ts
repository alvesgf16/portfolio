import { describe, expect, it } from "vitest";

import { withSkillToggled } from "@/lib/with-skill-toggled";

describe("withSkillToggled", () => {
  it("adds a skill that is not selected", () => {
    expect([...withSkillToggled(new Set(["React"]), "Supabase")]).toEqual([
      "React",
      "Supabase",
    ]);
  });

  it("removes a skill that is already selected", () => {
    expect([...withSkillToggled(new Set(["React"]), "React")]).toEqual([]);
  });

  it("leaves the original selection untouched", () => {
    const selectedSkills = new Set(["React"]);

    withSkillToggled(selectedSkills, "Supabase");

    expect([...selectedSkills]).toEqual(["React"]);
  });
});
