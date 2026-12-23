import { describe, expect, it } from "vitest";

import { sectionIdsWithoutMatches } from "@/lib/section-ids-without-matches";
import { reactEntry, supabaseEntry } from "@/lib/skill-filter.harness";

describe("sectionIdsWithoutMatches", () => {
  const entriesBySectionId = {
    experience: [reactEntry],
    project: [supabaseEntry],
  };

  it("hides no section while no skill is selected", () => {
    expect([
      ...sectionIdsWithoutMatches(entriesBySectionId, new Set()),
    ]).toEqual([]);
  });

  it("hides only sections with no entry using a selected skill", () => {
    const selectedSkills = new Set(["Supabase"]);

    expect([
      ...sectionIdsWithoutMatches(entriesBySectionId, selectedSkills),
    ]).toEqual(["experience"]);
  });
});
