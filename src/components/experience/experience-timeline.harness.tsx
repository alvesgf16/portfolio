import { render } from "@testing-library/react";

import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import {
  bulletTextsFrom,
  renderedBulletTexts,
} from "@/components/shared/bullets/bullet-texts.harness";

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
  expandedBullets: [],
};

export const expandableFixture: ExperienceEntry = {
  ...experienceFixture,
  id: "expandable",
  expandedBullets: [
    {
      id: "platform-migration",
      text: "Led the platform migration that cut release time in half",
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

export const earlierAcmeExpandableFixture: ExperienceEntry = {
  ...expandableFixture,
  id: "acme-earlier",
  start: "2023-01",
  end: "2023-12",
  expandedBullets: [
    {
      id: "earlier-platform",
      text: "Shipped the earlier platform work used by every customer",
    },
  ],
};

export const laterAcmeExpandableFixture: ExperienceEntry = {
  ...expandableFixture,
  id: "acme-later",
  start: "2024-01",
  end: "2024-12",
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
  return [...entries].sort(byMostRecentStart).flatMap(toVisibleBulletTexts);
}

function byMostRecentStart(earlier: ExperienceEntry, later: ExperienceEntry) {
  return later.start.localeCompare(earlier.start);
}

function toVisibleBulletTexts(entry: ExperienceEntry): string[] {
  return bulletTextsFrom(entry.visibleBullets);
}

export function expectedExpandedBulletTexts(entry: ExperienceEntry): string[] {
  return bulletTextsFrom(entry.expandedBullets);
}
