import { act, fireEvent, render, within } from "@testing-library/react";
import { vi } from "vitest";

import { SkillGroupsCarousel } from "@/components/skills/skill-groups-carousel";
import {
  languagesFixture,
  practicesFixture,
} from "@/components/skills/skill-groups-list.harness";

import type { SkillGroup } from "@/types/domain/skill-group";

export { languagesFixture, practicesFixture };

export const twoGroupFixtures: readonly SkillGroup[] = [
  languagesFixture,
  practicesFixture,
];

export function renderSkillGroupsCarousel(
  groups: readonly SkillGroup[] = twoGroupFixtures,
) {
  const { container } = render(<SkillGroupsCarousel groups={groups} />);

  return container;
}

export function groupTab(container: HTMLElement, label: string) {
  return within(container).getByRole("button", { name: label });
}

export function groupTabLabels(container: HTMLElement): string[] {
  const toLabel = (tab: HTMLElement) => tab.textContent ?? "";

  return within(container).getAllByRole("button").map(toLabel);
}

export function clickGroupTab(container: HTMLElement, label: string) {
  fireEvent.click(groupTab(container, label));
}

export function advanceCarouselTime(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

export function visibleGroupHeading(container: HTMLElement, label: string) {
  return within(container).queryByRole("heading", { name: label });
}

export function visibleSkill(container: HTMLElement, skill: string) {
  return within(container).queryByText(skill);
}

export function pressedTabLabels(container: HTMLElement): string[] {
  const isPressed = (tab: HTMLElement) =>
    tab.getAttribute("aria-pressed") === "true";
  const toLabel = (tab: HTMLElement) => tab.textContent ?? "";

  return within(container)
    .getAllByRole("button")
    .filter(isPressed)
    .map(toLabel);
}
