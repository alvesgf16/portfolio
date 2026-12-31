import { describe, expect, it } from "vitest";

import { filterAnnouncement } from "@/lib/filter-announcement";
import { reactEntry, supabaseEntry } from "@/lib/skill-filter.harness";

const entriesBySectionId = {
  experience: [reactEntry],
  project: [supabaseEntry],
};

describe("filterAnnouncement", () => {
  it("announces that filters were cleared when no skill is selected", () => {
    expect(filterAnnouncement(entriesBySectionId, new Set())).toBe(
      "Filters cleared.",
    );
  });

  it("includes the selected skills with the match counts", () => {
    expect(filterAnnouncement(entriesBySectionId, new Set(["React"]))).toBe(
      "Selected React. 1 experience entry and 0 projects match.",
    );
  });

  it("changes the announcement when the same counts match a new selection", () => {
    const first = filterAnnouncement(entriesBySectionId, new Set(["React"]));
    const next = filterAnnouncement(
      entriesBySectionId,
      new Set(["React", "TypeScript"]),
    );

    expect(first).toBe(
      "Selected React. 1 experience entry and 0 projects match.",
    );
    expect(next).toBe(
      "Selected React, TypeScript. 1 experience entry and 0 projects match.",
    );
  });
});
