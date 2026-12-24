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

  it("keeps a section without entries while no skill is selected", () => {
    const withEmptySection = { ...entriesBySectionId, education: [] };

    expect([...sectionIdsWithoutMatches(withEmptySection, new Set())]).toEqual(
      [],
    );
  });

  it("hides only sections with no entry using a selected skill", () => {
    const selectedSkills = new Set(["Supabase"]);

    expect([
      ...sectionIdsWithoutMatches(entriesBySectionId, selectedSkills),
    ]).toEqual(["experience"]);
  });

  it("hides no section when no entry uses any selected skill", () => {
    const selectedSkills = new Set(["Python"]);

    expect([
      ...sectionIdsWithoutMatches(entriesBySectionId, selectedSkills),
    ]).toEqual([]);
  });

  it("ignores selected skills that no entry uses", () => {
    const selectedSkills = new Set(["Python", "Supabase"]);

    expect([
      ...sectionIdsWithoutMatches(entriesBySectionId, selectedSkills),
    ]).toEqual(["experience"]);
  });
});
