import type { ExperienceBullet } from "@/types/domain/experience-bullet";

export function renderedBulletTexts(container: HTMLElement): string[] {
  const toText = (item: Element) => item.textContent ?? "";

  return [...container.querySelectorAll("ul > li")].map(toText);
}

export function bulletTextsFrom(
  bullets: readonly ExperienceBullet[],
): string[] {
  const toText = (bullet: ExperienceBullet) => bullet.text;

  return bullets.map(toText);
}
