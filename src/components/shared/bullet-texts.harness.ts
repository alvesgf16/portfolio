import { isInaccessible, within } from "@testing-library/dom";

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
  return within(list).queryAllByRole("listitem").map(toVisibleOwnedText);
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

function toVisibleOwnedText(item: HTMLElement): string {
  const itemClone = item.cloneNode(true) as HTMLElement;

  for (const element of itemClone.querySelectorAll("*")) {
    if (isInaccessible(element)) {
      element.remove();
    }
  }

  return normalizeWhitespace(itemClone.textContent ?? "");
}
