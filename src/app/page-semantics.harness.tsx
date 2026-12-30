import { within } from "@testing-library/react";

import { selectedProjectFor } from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import {
  experienceDisclosureSubject,
  projectDisclosureSubject,
} from "@/lib/disclosure-subject";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type ExpandableEntry = {
  expandedBullets: readonly unknown[];
};

export function headingLevelsIn(container: HTMLElement): HeadingLevel[] {
  const toLevel = (heading: Element) =>
    Number(heading.tagName.slice(1)) as HeadingLevel;

  return [...container.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(toLevel);
}

export function skippedHeadingSteps(levels: readonly HeadingLevel[]): string[] {
  const skipped: string[] = [];

  levels.forEach((level, index) => {
    const previous = levels[index - 1];

    if (previous !== undefined && level > previous + 1) {
      skipped.push(`h${previous} to h${level}`);
    }
  });

  return skipped;
}

export function pageControls(container: HTMLElement): HTMLElement[] {
  const page = within(container);

  return [...page.queryAllByRole("link"), ...page.queryAllByRole("button")];
}

export function expectedMoreControlNames(): string[] {
  const toExperienceName = (entry: (typeof resume.experience)[number]) =>
    `More, ${experienceDisclosureSubject(entry)}`;
  const project = selectedProjectFor(resume);
  const experienceNames = [...resume.experience]
    .sort(byMostRecentStart)
    .filter(hasExpandedBullets)
    .map(toExperienceName);

  if (project === undefined || !hasExpandedBullets(project)) {
    return experienceNames;
  }

  return [...experienceNames, `More, ${projectDisclosureSubject(project)}`];
}

function hasExpandedBullets(entry: ExpandableEntry): boolean {
  return entry.expandedBullets.length > 0;
}

function byMostRecentStart(
  earlier: (typeof resume.experience)[number],
  later: (typeof resume.experience)[number],
): number {
  return later.start.localeCompare(earlier.start);
}
