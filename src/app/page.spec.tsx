import { describe, expect, it } from "vitest";

import { resume } from "@/content/resume/resume";

import {
  contentEducationInstitutions,
  contentSkillGroupLabels,
  missingExperienceBullets,
  missingProjectBullets,
  missingSkillBadges,
  missingVolunteerTitles,
  renderedEducationInstitutions,
  renderedProjectNames,
  renderedSkillGroupLabels,
  renderHome,
  selectedProject,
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

  it("renders every experience bullet", () => {
    const container = renderHome();

    expect(missingExperienceBullets(container)).toEqual([]);
  });

  it("selects exactly one project", () => {
    const container = renderHome();

    expect(renderedProjectNames(container)).toEqual([selectedProject().name]);
  });

  it("renders the selected project name", () => {
    const container = renderHome();

    expect(container.querySelector("#project")).toHaveTextContent(
      selectedProject().name,
    );
  });

  it("renders every selected project bullet", () => {
    const container = renderHome();

    expect(missingProjectBullets(container)).toEqual([]);
  });

  it("renders every education entry", () => {
    const container = renderHome();

    expect(renderedEducationInstitutions(container)).toEqual(
      contentEducationInstitutions(),
    );
  });

  it("renders every volunteer entry", () => {
    const container = renderHome();

    expect(resume.additional.length).toBeGreaterThan(0);
    expect(missingVolunteerTitles(container)).toEqual([]);
  });

  it("renders every skill group label", () => {
    const container = renderHome();

    expect(resume.skillGroups.length).toBeGreaterThan(0);
    expect(renderedSkillGroupLabels(container)).toEqual(
      contentSkillGroupLabels(),
    );
  });

  it("renders every skill badge", () => {
    const container = renderHome();

    expect(resume.skillGroups.some((group) => group.skills.length > 0)).toBe(
      true,
    );
    expect(missingSkillBadges(container)).toEqual([]);
  });

  it("links every sticky nav item to its section", () => {
    const container = renderHome();

    expect(unlinkedNavHrefs(container)).toEqual([]);
  });
});
