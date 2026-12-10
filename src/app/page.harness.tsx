import { render, within } from "@testing-library/react";

import { resumeSections, stickyNavAnchorsFor } from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import { visibleBulletTextsMissingFrom } from "@/components/shared/visible-bullet-texts-missing-from";

import Home from "@/app/page";

import { ProjectEntry } from "@/types/domain/project-entry";
import { ResumeSection } from "@/types/ui/resume-section";
import { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

export function renderHome() {
  const { container } = render(<Home />);

  return container;
}

export function selectedProject() {
  const isSelected = (candidate: ProjectEntry) =>
    candidate.id === resume.selectedProjectId;
  const project = resume.projects.find(isSelected);

  if (project === undefined) {
    throw new Error(
      `No project matches selectedProjectId "${resume.selectedProjectId}"`,
    );
  }

  return project;
}

export function renderedProjectNames(container: HTMLElement): string[] {
  const projectSection = container.querySelector("#project");
  const toName = (heading: Element) => heading.textContent ?? "";

  return Array.from(projectSection?.querySelectorAll("h3") ?? []).map(toName);
}

export function unmountedSectionIds(container: HTMLElement): string[] {
  const isMissing = (section: ResumeSection) => {
    const sectionElement = container.querySelector(`#${section.id}`);

    return sectionElement === null;
  };
  const toIds = (section: ResumeSection) => section.id;

  return resumeSections.filter(isMissing).map(toIds);
}

export function missingExperienceBullets(container: HTMLElement): string[] {
  const experienceSection = container.querySelector("#experience");

  return visibleBulletTextsMissingFrom(experienceSection, resume.experience);
}

export function missingProjectBullets(container: HTMLElement): string[] {
  const projectSection = container.querySelector("#project");

  return visibleBulletTextsMissingFrom(projectSection, [selectedProject()]);
}

function expectedNavAnchors() {
  return stickyNavAnchorsFor(resumeSections);
}

function brokenExpectedNavHrefs(
  nav: HTMLElement,
  container: HTMLElement,
): string[] {
  const isBroken = (anchor: StickyNavAnchor) => {
    const link = within(nav).queryByRole("link", { name: anchor.label });
    const linkHref = link?.getAttribute("href");
    const anchorTarget = container.querySelector(anchor.href);

    return linkHref !== anchor.href || anchorTarget === null;
  };
  const toHref = (anchor: StickyNavAnchor) => anchor.href;

  return expectedNavAnchors().filter(isBroken).map(toHref);
}

function unexpectedNavHrefs(nav: HTMLElement): string[] {
  const expectedHrefs = new Set(
    expectedNavAnchors().map((anchor) => anchor.href),
  );
  const toHref = (link: HTMLElement) => link.getAttribute("href") ?? "";
  const isUnexpected = (href: string) => !expectedHrefs.has(href);

  return within(nav).getAllByRole("link").map(toHref).filter(isUnexpected);
}

export function unlinkedNavHrefs(container: HTMLElement): string[] {
  const nav = within(container).getByRole("navigation", { name: "Page" });

  return [
    ...brokenExpectedNavHrefs(nav, container),
    ...unexpectedNavHrefs(nav),
  ];
}
