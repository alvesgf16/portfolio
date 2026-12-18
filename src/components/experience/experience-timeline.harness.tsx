import { fireEvent, render, within } from "@testing-library/react";
import { expect } from "vitest";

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

export function expectExpandedBulletsHidden(
  container: HTMLElement,
  entry: ExperienceEntry,
) {
  forEachExpandedBullet(container, entry, expectElementHidden);
}

export function expectExpandedBulletsVisible(
  container: HTMLElement,
  entry: ExperienceEntry,
) {
  forEachExpandedBullet(container, entry, expectElementVisible);
}

function forEachExpandedBullet(
  container: HTMLElement,
  entry: ExperienceEntry,
  assertElement: (element: HTMLElement) => void,
) {
  expandedBulletElements(container, entry).forEach(assertElement);
}

function expandedBulletElements(
  container: HTMLElement,
  entry: ExperienceEntry,
) {
  const toElement = (text: string) => within(container).getByText(text);

  return expectedExpandedBulletTexts(entry).map(toElement);
}

function expectElementHidden(element: HTMLElement) {
  expect(element).not.toBeVisible();
}

function expectElementVisible(element: HTMLElement) {
  expect(element).toBeVisible();
}

export function toggleButton(container: HTMLElement) {
  return within(container).queryByRole("button");
}

export function moreControl(container: HTMLElement) {
  return within(container).queryByRole("button", { name: "More" });
}

export function lessControl(container: HTMLElement) {
  return within(container).queryByRole("button", { name: "Less" });
}

export function activateMore(container: HTMLElement) {
  const control = moreControl(container);

  if (control === null) {
    throw new Error("Expected a More control");
  }

  fireEvent.click(control);
}

export function activateLess(container: HTMLElement) {
  const control = lessControl(container);

  if (control === null) {
    throw new Error("Expected a Less control");
  }

  fireEvent.click(control);
}
