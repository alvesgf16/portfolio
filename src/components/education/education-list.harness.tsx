import { render, within } from "@testing-library/react";

import { EducationList } from "@/components/education/education-list";

import type { EducationEntry } from "@/types/domain/education-entry";

export const gpaDetailFixture = "GPA 3.97";

export const educationFixture: EducationEntry = {
  id: "springfield-poly",
  institution: "Springfield Polytechnic",
  credential: "Diploma, Software Development",
  start: "2023-09",
  end: "2025-04",
  detail: gpaDetailFixture,
};

export const bootcampFixture: EducationEntry = {
  id: "shelbyville-code",
  institution: "Shelbyville Code Academy",
  credential: "Certificate, Web Development",
  start: "2021-09",
  end: "2022-09",
};

export const ongoingFixture: EducationEntry = {
  id: "capital-city-u",
  institution: "Capital City University",
  credential: "Bachelor of Science, Computer Science",
  start: "2024-09",
  end: null,
};

export function renderEducationList(
  entries: readonly EducationEntry[] = [educationFixture],
) {
  const { container } = render(<EducationList entries={entries} />);

  return container;
}

export function renderedInstitutions(container: HTMLElement): string[] {
  const toText = (heading: Element) => heading.textContent ?? "";

  return [...container.querySelectorAll("li h3")].map(toText);
}

export function visibleDateRange(
  container: HTMLElement,
  expected: string,
): HTMLElement {
  const expectedDateParagraph = (_: string, element: Element | null): boolean =>
    element instanceof HTMLParagraphElement &&
    (element.textContent ?? "") === expected;

  return within(container).getByText(expectedDateParagraph);
}
