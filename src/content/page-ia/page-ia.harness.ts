import {
  type ProjectSelection,
  type ResumeSectionId,
  resumeSections,
  stickyNavAnchorsFor,
} from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import type { ProjectEntry } from "@/types/domain/project-entry";
import type { ResumeSection } from "@/types/ui/resume-section";
import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

type ResumeSectionList = readonly ResumeSection<ResumeSectionId>[];

export function navHrefs(sections: ResumeSectionList): string[] {
  const toHref = (anchor: StickyNavAnchor) => anchor.href;

  return stickyNavAnchorsFor(sections).map(toHref);
}

export function sectionHrefs(): string[] {
  const toHref = (section: ResumeSection) => `#${section.id}`;

  return resumeSections.map(toHref);
}

export function lastNavAnchor(): StickyNavAnchor | undefined {
  return stickyNavAnchorsFor(resumeSections).at(-1);
}

export function misalignedNavLabelSectionIds(): string[] {
  const toId = (section: ResumeSection) => section.id;
  const hasMisalignedNavLabel = (section: ResumeSection) =>
    section.id !== "project" && section.navLabel !== section.title;

  return resumeSections.filter(hasMisalignedNavLabel).map(toId);
}

export function projectSection(): ResumeSection | undefined {
  const isProjectSection = (section: ResumeSection) => section.id === "project";

  return resumeSections.find(isProjectSection);
}

export function projectNavAnchor(): StickyNavAnchor | undefined {
  const isProjectAnchor = (anchor: StickyNavAnchor) =>
    anchor.href === "#project";

  return stickyNavAnchorsFor(resumeSections).find(isProjectAnchor);
}

export function firstProject(): ProjectEntry | undefined {
  return resume.projects[0];
}

export function contentProjectSelection(): ProjectSelection {
  return resume;
}

export function unmatchedProjectSelection(): ProjectSelection {
  return { projects: resume.projects, selectedProjectId: "unmatched-project" };
}
