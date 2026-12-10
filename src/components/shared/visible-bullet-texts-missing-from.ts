import type { ExperienceBullet } from "@/types/domain/experience-bullet";

interface EntryWithVisibleBullets {
  visibleBullets: readonly ExperienceBullet[];
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function renderedBulletTextsFrom(root: Element | null): string[] {
  return Array.from(root?.querySelectorAll("ul li") ?? []).map((item) =>
    normalizeWhitespace(item.textContent ?? ""),
  );
}

function visibleTextsFrom(entry: EntryWithVisibleBullets): string[] {
  return entry.visibleBullets.map((bullet) => normalizeWhitespace(bullet.text));
}

export function visibleBulletTextsMissingFrom(
  root: Element | null,
  entries: readonly EntryWithVisibleBullets[],
): string[] {
  const renderedBulletTexts = renderedBulletTextsFrom(root);
  const isMissing = (text: string) => !renderedBulletTexts.includes(text);

  return entries.flatMap(visibleTextsFrom).filter(isMissing);
}
