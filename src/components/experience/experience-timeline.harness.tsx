import { render } from "@testing-library/react";

import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import {
  bulletTextsFrom,
  renderedBulletTexts,
} from "@/components/shared/bullet-texts.harness";

import type { ExperienceEntry } from "@/types/domain/experience-entry";

export { renderedBulletTexts };

export const experienceFixture: ExperienceEntry = {
  id: "acme",
  company: "Acme Corp",
  role: "Software Developer",
  url: "https://acme.example.com/",
  location: "Calgary, AB",
  start: "2024-01",
  end: "2024-12",
  technologies: ["React", "TypeScript"],
  visibleBullets: [
    {
      id: "checkout-flow",
      text: "Shipped the checkout flow used by every customer",
    },
  ],
};

export const globexFixture: ExperienceEntry = {
  ...experienceFixture,
  id: "globex",
  company: "Globex",
};

export const initechFixture: ExperienceEntry = {
  ...experienceFixture,
  id: "initech",
  company: "Initech",
  start: "2025-06",
  end: null,
};

export const ongoingFixture: ExperienceEntry = {
  ...experienceFixture,
  end: null,
};

export function renderExperienceTimeline(
  entries: readonly ExperienceEntry[] = [experienceFixture],
) {
  const { container } = render(<ExperienceTimeline entries={entries} />);

  return container;
}

export function renderedDatetimes(container: HTMLElement) {
  const timeElements = container.querySelectorAll("time[datetime]");
  const toDatetime = (time: Element) => time.getAttribute("datetime");

  return [...timeElements].map(toDatetime);
}

export function expectedBulletTexts(
  entries: readonly ExperienceEntry[],
): string[] {
  return [...entries].sort(byMostRecentStart).flatMap(toBulletTexts);
}

function byMostRecentStart(earlier: ExperienceEntry, later: ExperienceEntry) {
  return later.start.localeCompare(earlier.start);
}

function toBulletTexts(entry: ExperienceEntry): string[] {
  return bulletTextsFrom(entry.visibleBullets);
}
