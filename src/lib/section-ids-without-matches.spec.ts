import { describe, expect, it } from "vitest";

import { sectionIdsWithoutMatches } from "@/lib/section-ids-without-matches";
import { reactEntry, supabaseEntry } from "@/lib/skill-filter.harness";

const entriesBySectionId = {
  experience: [reactEntry],
  project: [supabaseEntry],
};

describe("sectionIdsWithoutMatches", () => {
  it("hides nothing while no skill is selected", () => {
    const hidden = sectionIdsWithoutMatches(
      { ...entriesBySectionId, education: [] },
      new Set(),
    );

    expect([...hidden]).toEqual([]);
  });

  it("hides nothing when no entry uses any selected skill", () => {
    const hidden = sectionIdsWithoutMatches(
      entriesBySectionId,
      new Set(["Python"]),
    );

    expect([...hidden]).toEqual([]);
  });

  it("keeps sections matching any selected skill and ignores unused skills", () => {
    const hidden = sectionIdsWithoutMatches(
      { ...entriesBySectionId, education: [supabaseEntry] },
      new Set(["TypeScript", "Supabase", "Python"]),
    );

    expect([...hidden]).toEqual([]);
  });

  it("hides a section whose entries match none of the selected skills", () => {
    const hidden = sectionIdsWithoutMatches(
      entriesBySectionId,
      new Set(["TypeScript", "Python"]),
    );

    expect([...hidden]).toEqual(["project"]);
  });
});
