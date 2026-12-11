import { resume } from "@/content/resume/resume";

import { formatMonth } from "@/lib/format-month";

import { ExperienceBullet } from "@/types/domain/experience-bullet";
import { ExperienceEntry } from "@/types/domain/experience-entry";
import { ProjectEntry } from "@/types/domain/project-entry";
import { YearMonth } from "@/types/domain/year-month";

type DatedEntry = ExperienceEntry | ProjectEntry;

const datedEntries = [...resume.experience, ...resume.projects];

export function isHttpsUrlWithHost(value: string): boolean {
  if (!URL.canParse(value)) {
    return false;
  }

  const url = new URL(value);

  return url.protocol === "https:" && url.hostname !== "";
}

export function unformattableDates(): string[] {
  const toDates = (entry: DatedEntry) => [entry.start, entry.end];
  const byNonNull = (date: YearMonth | null) => date !== null;
  const byUnformattable = (date: YearMonth) =>
    formatMonth(date).status !== "formatted";

  return datedEntries
    .flatMap(toDates)
    .filter(byNonNull)
    .filter(byUnformattable);
}

export function entryIdsEndingBeforeStart(): string[] {
  const hasEndBeforeStart = (entry: DatedEntry): boolean =>
    (entry.end ?? entry.start) < entry.start;

  return idsFor(datedEntries.filter(hasEndBeforeStart));
}

export function entryIdsWithoutHttpsUrl(): string[] {
  const hasInvalidUrl = (entry: DatedEntry) => !isHttpsUrlWithHost(entry.url);

  return idsFor(datedEntries.filter(hasInvalidUrl));
}

export function entryIdsWithoutVisibleBullets(): string[] {
  const hasNoVisibleBullets = (entry: DatedEntry) =>
    entry.visibleBullets.length === 0;

  return idsFor(datedEntries.filter(hasNoVisibleBullets));
}

export function entryIdsWithDuplicateBulletIds(): string[] {
  const hasDuplicateBulletIds = (entry: DatedEntry) => {
    const toBulletId = (bullet: ExperienceBullet) => bullet.id;
    const bulletIds = entry.visibleBullets.map(toBulletId);

    return new Set(bulletIds).size !== bulletIds.length;
  };

  return idsFor(datedEntries.filter(hasDuplicateBulletIds));
}

export function projectIds(): string[] {
  return idsFor([...resume.projects]);
}

function idsFor(entries: DatedEntry[]) {
  const toId = (entry: DatedEntry) => entry.id;

  return entries.map(toId);
}
