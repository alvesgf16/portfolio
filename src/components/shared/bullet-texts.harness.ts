import { within } from "@testing-library/react";

import type { ExperienceBullet } from "@/types/domain/experience-bullet";

export function renderedBulletTexts(container: HTMLElement): string[] {
  return bulletListsIn(container).flatMap(toListItemTexts);
}

function bulletListsIn(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll("ul")].filter(isHTMLElement);
}

function isHTMLElement(element: Element): element is HTMLElement {
  return element instanceof HTMLElement;
}

function toListItemTexts(list: HTMLElement): string[] {
  return within(list).queryAllByRole("listitem").map(toTextContent);
}

export function bulletTextsFrom(
  bullets: readonly ExperienceBullet[],
): string[] {
  return bullets.map(toText);
}

function toText(bullet: ExperienceBullet): string {
  return normalizeWhitespace(bullet.text);
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function toTextContent(item: HTMLElement): string {
  return normalizeWhitespace(item.textContent ?? "");
}
