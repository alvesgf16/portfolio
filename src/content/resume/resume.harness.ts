import { resume } from "@/content/resume/resume";

import { formatMonth } from "@/lib/format-month";

import { EducationEntry } from "@/types/domain/education-entry";
import { ExperienceBullet } from "@/types/domain/experience-bullet";
import { ExperienceEntry } from "@/types/domain/experience-entry";
import { ProjectEntry } from "@/types/domain/project-entry";
import { YearMonth } from "@/types/domain/year-month";

type DatedEntry = ExperienceEntry | ProjectEntry;
type DateSpan = Pick<DatedEntry | EducationEntry, "start" | "end">;
type IdentifiedEntry = Pick<DatedEntry | EducationEntry, "id">;

const datedEntries = [...resume.experience, ...resume.projects];

export function isHttpsUrlWithHost(value: string): boolean {
  return URL.canParse(value) && isHttpsWithHost(new URL(value));
}

function isHttpsWithHost(url: URL): boolean {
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
  return idsFor(datedEntries.filter(endsBeforeStart));
}

function idsFor(entries: readonly IdentifiedEntry[]) {
  const toId = (entry: IdentifiedEntry) => entry.id;

  return entries.map(toId);
}

function endsBeforeStart(span: DateSpan): boolean {
  return (span.end ?? span.start) < span.start;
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

export function educationIdsWithBlankNames(): string[] {
  const isBlank = (value: string) => value.trim() === "";
  const hasBlankName = (entry: EducationEntry) =>
    isBlank(entry.institution) || isBlank(entry.credential);

  return idsFor(resume.education.filter(hasBlankName));
}

export function educationIdsEndingBeforeStart(): string[] {
  return idsFor(resume.education.filter(endsBeforeStart));
}

export function duplicateEducationIds(): string[] {
  const ids = idsFor(resume.education);
  const isRepeat = (id: string, index: number) => ids.indexOf(id) !== index;

  return ids.filter(isRepeat);
}
