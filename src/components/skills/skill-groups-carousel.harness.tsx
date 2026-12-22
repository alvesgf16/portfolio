import { act, fireEvent, render, within } from "@testing-library/react";
import { vi } from "vitest";

import { SkillGroupsCarousel } from "@/components/skills/skill-groups-carousel";
import {
  allGroupFixtures,
  languagesFixture,
  practicesFixture,
} from "@/components/skills/skill-groups-list.harness";

import type { SkillGroup } from "@/types/domain/skill-group";

export { allGroupFixtures, languagesFixture, practicesFixture };

export const twoGroupFixtures: readonly SkillGroup[] = [
  languagesFixture,
  practicesFixture,
];

const PREVIOUS_LABEL = "Previous skill group";
const NEXT_LABEL = "Next skill group";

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

  return groupTabs(container).map(toLabel);
}

export function clickGroupTab(container: HTMLElement, label: string) {
  fireEvent.click(groupTab(container, label));
}

export function previousControl(container: HTMLElement) {
  return within(container).getByRole("button", { name: PREVIOUS_LABEL });
}

export function nextControl(container: HTMLElement) {
  return within(container).getByRole("button", { name: NEXT_LABEL });
}

export function clickPreviousControl(container: HTMLElement) {
  fireEvent.click(previousControl(container));
}

export function clickNextControl(container: HTMLElement) {
  fireEvent.click(nextControl(container));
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

  return groupTabs(container).filter(isPressed).map(toLabel);
}

export function carouselTrack(container: HTMLElement) {
  return container.querySelector("[data-carousel-track]");
}

export function slidePresenceForGroup(
  container: HTMLElement,
  groupLabel: string,
): string | null {
  const heading = within(container).getByText(groupLabel, {
    selector: "h3",
  });
  const slide = heading.closest("[data-slide-presence]");

  return slide?.getAttribute("data-slide-presence") ?? null;
}

function groupTabs(container: HTMLElement): HTMLElement[] {
  const isGroupTab = (button: HTMLElement) =>
    button.hasAttribute("aria-pressed");

  return within(container).getAllByRole("button").filter(isGroupTab);
}
