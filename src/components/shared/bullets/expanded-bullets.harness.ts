import { fireEvent, within } from "@testing-library/react";
import { expect } from "vitest";

import { bulletTextsFrom } from "@/components/shared/bullets/bullet-texts.harness";

import type { ExperienceBullet } from "@/types/domain/experience-bullet";

export function toggleButton(container: HTMLElement) {
  return within(container).queryByRole("button");
}

export function moreControl(container: HTMLElement) {
  return within(container).queryByRole("button", { name: /^More,/ });
}

export function moreControlNames(container: HTMLElement): string[] {
  const toName = (button: HTMLElement) =>
    button.getAttribute("aria-label") ?? "";

  return within(container)
    .queryAllByRole("button", { name: /^More,/ })
    .map(toName);
}

export function lessControl(container: HTMLElement) {
  return within(container).queryByRole("button", { name: /^Less,/ });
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

export function expectExpandedBulletsHidden(
  container: HTMLElement,
  bullets: readonly ExperienceBullet[],
) {
  bulletElements(container, bullets).forEach(expectElementHidden);
}

export function expectExpandedBulletsVisible(
  container: HTMLElement,
  bullets: readonly ExperienceBullet[],
) {
  bulletElements(container, bullets).forEach(expectElementVisible);
}

function bulletElements(
  container: HTMLElement,
  bullets: readonly ExperienceBullet[],
) {
  const toElement = (text: string) => within(container).getByText(text);

  return bulletTextsFrom(bullets).map(toElement);
}

function expectElementHidden(element: HTMLElement) {
  expect(element).not.toBeVisible();
}

function expectElementVisible(element: HTMLElement) {
  expect(element).toBeVisible();
}
