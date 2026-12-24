import { describe, expect, it } from "vitest";

import { reactEntry, supabaseEntry } from "@/lib/skill-filter.harness";
import { usesAnySelectedSkill } from "@/lib/uses-any-selected-skill";

describe("usesAnySelectedSkill", () => {
  it("matches every entry when no skill is selected", () => {
    expect(usesAnySelectedSkill(supabaseEntry, new Set())).toBe(true);
  });

  it("matches an entry that uses any selected skill", () => {
    const selectedSkills = new Set(["Python", "TypeScript"]);

    expect(usesAnySelectedSkill(reactEntry, selectedSkills)).toBe(true);
  });

  it("rejects an entry that uses none of the selected skills", () => {
    const selectedSkills = new Set(["React"]);

    expect(usesAnySelectedSkill(supabaseEntry, selectedSkills)).toBe(false);
  });
});
