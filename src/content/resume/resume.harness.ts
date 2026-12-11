import { resume } from "@/content/resume/resume";

import { formatMonth } from "@/lib/format-month";

import {
  AdditionalEntry,
  LanguagesEntry,
  VolunteerEntry,
} from "@/types/domain/additional-entry";
import { EducationEntry } from "@/types/domain/education-entry";
import { ExperienceBullet } from "@/types/domain/experience-bullet";
import { ExperienceEntry } from "@/types/domain/experience-entry";
import { ProjectEntry } from "@/types/domain/project-entry";
import { YearMonth } from "@/types/domain/year-month";

type DatedEntry = ExperienceEntry | ProjectEntry;
type DateSpan = Pick<
  DatedEntry | EducationEntry | VolunteerEntry,
  "start" | "end"
>;
type IdentifiedEntry = Pick<
  DatedEntry | EducationEntry | AdditionalEntry,
  "id"
>;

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
  return repeatsIn(idsFor(resume.education));
}

function repeatsIn(values: readonly string[]): string[] {
  const isRepeat = (value: string, index: number) =>
    values.indexOf(value) !== index;

  return values.filter(isRepeat);
}

export function duplicateAdditionalIds(): string[] {
  return repeatsIn(idsFor(resume.additional));
}

export function volunteerIdsEndingBeforeStart(): string[] {
  return idsFor(volunteerEntries().filter(endsBeforeStart));
}

function volunteerEntries(): readonly VolunteerEntry[] {
  return resume.additional;
}

export function namedLanguageLocales(): string[] {
  const isLanguages = (entry: AdditionalEntry): entry is LanguagesEntry =>
    "languages" in entry;
  const toLocales = (entry: LanguagesEntry) =>
    entry.languages.filter(hasName).map((language) => language.locale);

  return resume.additional.filter(isLanguages).flatMap(toLocales);
}

function hasName(language: LanguagesEntry["languages"][number]): boolean {
  return language.name.trim() !== "";
}
