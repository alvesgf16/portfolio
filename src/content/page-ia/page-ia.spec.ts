import { describe, expect, it } from "vitest";

import {
  contactDestination,
  resumeSections,
  visibleResumeSections,
} from "@/content/page-ia/page-ia";
import {
  firstProject,
  lastNavAnchor,
  misalignedNavLabelSectionIds,
  navHrefs,
  projectNavAnchor,
  projectSection,
  sectionHrefs,
} from "@/content/page-ia/page-ia.harness";

describe("page IA", () => {
  it("includes every resume section in the sticky nav", () => {
    expect(navHrefs(resumeSections)).toEqual(
      expect.arrayContaining(sectionHrefs()),
    );
  });

  it("ends with the contact destination after resume sections", () => {
    expect(lastNavAnchor()).toEqual({
      href: `#${contactDestination.id}`,
      label: contactDestination.navLabel,
    });
  });

  it("keeps nav labels aligned with section titles except project", () => {
    expect(misalignedNavLabelSectionIds()).toEqual([]);
  });

  it("labels the project section differently in nav and heading", () => {
    expect(projectSection()).toMatchObject({
      navLabel: "Project",
      title: "Selected project",
    });
    expect(projectNavAnchor()).toEqual({
      href: "#project",
      label: "Project",
    });
  });

  it("keeps every section when a project is selected", () => {
    expect(visibleResumeSections(firstProject())).toEqual(resumeSections);
  });

  it("drops the project section and its nav link without a selected project", () => {
    const sections = visibleResumeSections(undefined);
    const withoutProject = resumeSections.filter(
      (section) => section.id !== "project",
    );

    expect(sections).toEqual(withoutProject);
    expect(navHrefs(sections)).toEqual([
      ...withoutProject.map((section) => `#${section.id}`),
      `#${contactDestination.id}`,
    ]);
  });
});
