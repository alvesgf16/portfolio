import { render } from "@testing-library/react";

import { AdditionalList } from "@/components/additional/additional-list";

import type {
  AdditionalEntry,
  LanguagesEntry,
  VolunteerEntry,
} from "@/types/domain/additional-entry";

export const volunteerFixture: VolunteerEntry = {
  id: "springfield-shelter",
  label: "Volunteer",
  title: "Adoption Desk Volunteer",
  organization: "Springfield Animal Shelter",
  start: "2024-05",
  end: null,
  summary: "Greeted visitors and matched families with adoptable pets.",
};

export const libraryVolunteerFixture: VolunteerEntry = {
  id: "shelbyville-library",
  label: "Volunteer",
  title: "Reading Program Volunteer",
  organization: "Shelbyville Public Library",
  start: "2022-01",
  end: "2023-06",
  summary: "Ran weekly reading circles for early readers.",
};

export const languagesFixture: LanguagesEntry = {
  id: "spoken-languages",
  label: "Languages",
  languages: [
    { locale: "en", name: "English" },
    { locale: "pt", name: "Português" },
  ],
};

export function renderAdditionalList(
  entries: readonly AdditionalEntry[] = [volunteerFixture],
) {
  const { container } = render(<AdditionalList entries={entries} />);

  return container;
}

export function renderedProse(container: HTMLElement): string[] {
  const toText = (paragraph: Element) => paragraph.textContent ?? "";
  const proseParagraphs = [...container.querySelectorAll("li p:first-of-type")];

  return proseParagraphs.map(toText);
}

export function expectedProse(entry: VolunteerEntry): string {
  return `${entry.title}, ${entry.organization}. ${entry.summary}`;
}
