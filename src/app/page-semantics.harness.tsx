import { within } from "@testing-library/react";

import { resume } from "@/content/resume/resume";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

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

export function moreControlNames(container: HTMLElement): string[] {
  const toName = (button: HTMLElement) =>
    button.getAttribute("aria-label") ?? "";

  return within(container)
    .queryAllByRole("button", { name: /^More,/ })
    .map(toName);
}

export function expectedMoreControlNames(): string[] {
  const toExperienceName = (entry: (typeof resume.experience)[number]) =>
    `More, ${entry.role}, ${entry.company}`;
  const project = resume.projects.find(
    (entry) => entry.id === resume.selectedProjectId,
  );
  const experienceNames = resume.experience.map(toExperienceName);

  return project === undefined
    ? experienceNames
    : [...experienceNames, `More, ${project.name}`];
}
