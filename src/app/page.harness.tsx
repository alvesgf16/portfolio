import { render, within } from "@testing-library/react";

import {
  contactDestination,
  resumeSections,
  stickyNavAnchorsFor,
} from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import Home from "@/app/page";

import type { ProjectEntry } from "@/types/domain/project-entry";
import type { ResumeSection } from "@/types/ui/resume-section";
import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

export function renderHome() {
  const { container } = render(<Home />);

  return container;
}

export function unmountedSectionIds(container: HTMLElement): string[] {
  const isMissing = (section: ResumeSection) => {
    const sectionElement = container.querySelector(`section#${section.id}`);

    return sectionElement === null;
  };
  const toIds = (section: ResumeSection) => section.id;

  return resumeSections.filter(isMissing).map(toIds);
}

export function selectedProjectHeadingIn(container: HTMLElement) {
  return within(projectSectionIn(container)).getByRole("heading", {
    name: selectedProject().name,
  });
}

function projectSectionIn(container: HTMLElement): HTMLElement {
  const projectSection = container.querySelector("#project");

  if (!(projectSection instanceof HTMLElement)) {
    throw new Error("Missing project section");
  }

  return projectSection;
}

function selectedProject() {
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

export function unlinkedNavHrefs(container: HTMLElement): string[] {
  const nav = within(container).getByRole("navigation", { name: "Page" });

  return [
    ...brokenExpectedNavHrefs(nav, container),
    ...unexpectedNavHrefs(nav),
  ];
}

function brokenExpectedNavHrefs(
  nav: HTMLElement,
  container: HTMLElement,
): string[] {
  const isBroken = (anchor: StickyNavAnchor) => {
    return (
      !hasExactlyOneMatchingLink(anchor, nav) ||
      destinationForHref(anchor.href, container) === null
    );
  };
  const toHref = (anchor: StickyNavAnchor) => anchor.href;

  return expectedNavAnchors().filter(isBroken).map(toHref);
}

function expectedNavAnchors() {
  return stickyNavAnchorsFor(resumeSections);
}

function hasExactlyOneMatchingLink(anchor: StickyNavAnchor, nav: HTMLElement) {
  const links = within(nav).getAllByRole("link");
  const key = navLinkKey(anchor.label, anchor.href);
  const matchesAnchorKey = (link: HTMLElement) => linkKey(link) === key;
  const matches = links.filter(matchesAnchorKey);

  return matches.length === 1;
}

function destinationForHref(href: string, container: HTMLElement) {
  return href === `#${contactDestination.id}`
    ? container.querySelector(`footer${href}`)
    : container.querySelector(`section${href}`);
}

function unexpectedNavHrefs(nav: HTMLElement): string[] {
  const seen = new Map<string, number>();
  const isUnexpected = (link: HTMLElement) =>
    linkExceedsExpectedCount(link, seen);
  const toHref = (link: HTMLElement) => link.getAttribute("href") ?? "";

  return within(nav).getAllByRole("link").filter(isUnexpected).map(toHref);
}

function linkExceedsExpectedCount(
  link: HTMLElement,
  seen: Map<string, number>,
): boolean {
  const key = linkKey(link);
  const count = (seen.get(key) ?? 0) + 1;

  seen.set(key, count);

  return count > expectedCountFor(key);
}

function linkKey(link: HTMLElement) {
  const href = link.getAttribute("href") ?? "";
  const label = (link.textContent ?? "").replace(/\s+/g, " ").trim();

  return navLinkKey(label, href);
}

function navLinkKey(label: string, href: string) {
  return `${label}|${href}`;
}

function expectedCountFor(key: string): number {
  const toExpectedKey = (anchor: StickyNavAnchor) =>
    navLinkKey(anchor.label, anchor.href);
  const matchesKey = (expected: string) => expected === key;

  return expectedNavAnchors().map(toExpectedKey).filter(matchesKey).length;
}
