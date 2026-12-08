import { ExperienceBullet } from "@/types/domain/experience-bullet";

interface EntryWithVisibleBullets {
  visibleBullets: readonly ExperienceBullet[];
}

export function visibleBulletTextsMissingFrom(
  root: Element | null,
  entries: readonly EntryWithVisibleBullets[],
): string[] {
  const normalizedContent = (root?.textContent ?? "").replace(/\s+/g, " ");
  const toText = (bullet: ExperienceBullet) => bullet.text;
  const toVisibleTexts = (entry: EntryWithVisibleBullets) =>
    entry.visibleBullets.map(toText);
  const isMissing = (text: string) => !normalizedContent.includes(text);

  return entries.flatMap(toVisibleTexts).filter(isMissing);
}
