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

function countsOf(texts: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();

  for (const text of texts) {
    counts.set(text, (counts.get(text) ?? 0) + 1);
  }

  return counts;
}

function surplusTexts(
  from: Map<string, number>,
  against: Map<string, number>,
): string[] {
  const surplus: string[] = [];

  for (const [text, count] of from) {
    const extra = count - (against.get(text) ?? 0);

    for (let index = 0; index < extra; index += 1) {
      surplus.push(text);
    }
  }

  return surplus;
}

export function visibleBulletTextsMissingFrom(
  root: Element | null,
  entries: readonly EntryWithVisibleBullets[],
): string[] {
  const expectedCounts = countsOf(entries.flatMap(visibleTextsFrom));
  const renderedCounts = countsOf(renderedBulletTextsFrom(root));

  return [
    ...surplusTexts(expectedCounts, renderedCounts),
    ...surplusTexts(renderedCounts, expectedCounts),
  ];
}
