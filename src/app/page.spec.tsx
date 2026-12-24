import { describe, expect, it } from "vitest";

import { resume } from "@/content/resume/resume";

import {
  backedSkillGroups,
  offeredGroupLabels,
  offeredSkills,
  renderHome,
  selectedProjectHeadingIn,
  unlinkedNavHrefs,
  unmountedSectionIds,
} from "@/app/page.harness";

describe("home page composition", () => {
  it("mounts every resume section id", () => {
    const container = renderHome();

    expect(unmountedSectionIds(container)).toEqual([]);
  });

  it("renders the summary lede from resume content", () => {
    const container = renderHome();

    expect(container.querySelector("#summary p")?.textContent).toBe(
      resume.summary,
    );
  });

  it("renders the selected project name", () => {
    const container = renderHome();

    expect(selectedProjectHeadingIn(container)).toBeInTheDocument();
  });

  it("offers only skills backed by an experience entry or the selected project", () => {
    const container = renderHome();
    const groups = backedSkillGroups();

    expect(offeredGroupLabels(container)).toEqual(
      groups.map((group) => group.label),
    );
    expect(offeredSkills(container)).toEqual(
      groups.flatMap((group) => group.skills),
    );
  });

  it("links every sticky nav item to its section", () => {
    const container = renderHome();

    expect(unlinkedNavHrefs(container)).toEqual([]);
  });
});
