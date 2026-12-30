import { selectedProjectFor } from "@/content/page-ia/page-ia";
import { resume } from "@/content/resume/resume";

import {
  experienceDisclosureSubject,
  projectDisclosureSubject,
} from "@/lib/disclosure-subject";
import { formatMonth } from "@/lib/format-month";

import type {
  AdditionalEntry,
  LanguagesEntry,
  VolunteerEntry,
} from "@/types/domain/additional-entry";
import type { EducationEntry } from "@/types/domain/education-entry";
import type { ExperienceBullet } from "@/types/domain/experience-bullet";
import type { ExperienceEntry } from "@/types/domain/experience-entry";
import type { ProjectEntry } from "@/types/domain/project-entry";
import type { SkillGroup } from "@/types/domain/skill-group";
import type { YearMonth } from "@/types/domain/year-month";

type DatedEntry = ExperienceEntry | ProjectEntry;
type DateSpan = Pick<
  DatedEntry | EducationEntry | VolunteerEntry,
  "start" | "end"
>;
type IdentifiedEntry = Pick<
  DatedEntry | EducationEntry | AdditionalEntry | SkillGroup,
  "id"
>;
type ExpandableEntry = {
  expandedBullets: readonly unknown[];
};

const datedEntries = [...resume.experience, ...resume.projects];

export const duplicateExpandedBulletIdFixture: ExperienceEntry = {
  id: "duplicate-expanded",
  company: "Acme Corp",
  role: "Software Developer",
  url: "https://acme.example.com/",
  location: "Calgary, AB",
  start: "2024-01",
  end: "2024-12",
  technologies: ["React"],
  visibleBullets: [{ id: "checkout-flow", text: "Shipped the checkout flow" }],
  expandedBullets: [
    { id: "checkout-flow", text: "Led the checkout flow migration" },
  ],
};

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
  return idsFor(datedEntries.filter(hasDuplicateBulletIds));
}

export function hasDuplicateBulletIds(entry: DatedEntry): boolean {
  const toBulletId = (bullet: ExperienceBullet) => bullet.id;
  const bulletIds = [...entry.visibleBullets, ...entry.expandedBullets].map(
    toBulletId,
  );

  return new Set(bulletIds).size !== bulletIds.length;
}

export function expandedBulletCountsFor(entryId: string): number[] {
  const hasEntryId = (entry: DatedEntry) => entry.id === entryId;
  const toExpandedBulletCount = (entry: DatedEntry) =>
    entry.expandedBullets.length;

  return datedEntries.filter(hasEntryId).map(toExpandedBulletCount);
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

export function duplicateExperienceIds(): string[] {
  return repeatsIn(idsFor(resume.experience));
}

export function duplicateDisclosureSubjects(): string[] {
  return repeatsIn(disclosureSubjects());
}

function disclosureSubjects(): string[] {
  const experienceSubjects = resume.experience
    .filter(hasExpandedBullets)
    .map(experienceDisclosureSubject);
  const project = selectedProjectFor(resume);

  if (project === undefined || !hasExpandedBullets(project)) {
    return experienceSubjects;
  }

  return [...experienceSubjects, projectDisclosureSubject(project)];
}

function hasExpandedBullets(entry: ExpandableEntry): boolean {
  return entry.expandedBullets.length > 0;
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
  return resume.additional.filter(isVolunteerEntry);
}

function isVolunteerEntry(entry: AdditionalEntry): entry is VolunteerEntry {
  return entry.kind === "volunteer";
}

export function namedLanguageLocales(): string[] {
  const toLocales = (entry: LanguagesEntry) => entry.languages.map(toLocale);

  return languageEntries().flatMap(toLocales);
}

function languageEntries(): readonly LanguagesEntry[] {
  return resume.additional.filter(isLanguagesEntry);
}

function isLanguagesEntry(entry: AdditionalEntry): entry is LanguagesEntry {
  return entry.kind === "languages";
}

function toLanguageId(language: LanguagesEntry["languages"][number]): string {
  return language.id;
}

function toLocale(language: LanguagesEntry["languages"][number]): string {
  return language.locale;
}

export function languageEntryIdsWithDuplicateLanguageIds(): string[] {
  return idsFor(languageEntries().filter(hasDuplicateLanguageIds));
}

function hasDuplicateLanguageIds(entry: LanguagesEntry): boolean {
  return repeatsIn(entry.languages.map(toLanguageId)).length > 0;
}

export function languageEntryIdsWithDuplicateLocales(): string[] {
  return idsFor(languageEntries().filter(hasDuplicateLocales));
}

function hasDuplicateLocales(entry: LanguagesEntry): boolean {
  return repeatsIn(entry.languages.map(toLocale)).length > 0;
}

export function languageEntryIdsWithBlankNames(): string[] {
  return idsFor(languageEntries().filter(hasBlankLanguageName));
}

function hasBlankLanguageName(entry: LanguagesEntry): boolean {
  const isBlank = (language: LanguagesEntry["languages"][number]) =>
    language.name.trim() === "";

  return entry.languages.some(isBlank);
}

export function languageEntryIdsWithBlankLocales(): string[] {
  return idsFor(languageEntries().filter(hasBlankLocale));
}

function hasBlankLocale(entry: LanguagesEntry): boolean {
  const isBlank = (language: LanguagesEntry["languages"][number]) =>
    language.locale.trim() === "";

  return entry.languages.some(isBlank);
}

export function languageEntryIdsWithInvalidLocales(): string[] {
  return idsFor(languageEntries().filter(hasInvalidLocale));
}

function hasInvalidLocale(entry: LanguagesEntry): boolean {
  const isInvalid = (language: LanguagesEntry["languages"][number]) =>
    !isCanonicalLocale(language.locale);

  return entry.languages.some(isInvalid);
}

export function isCanonicalLocale(tag: string): boolean {
  try {
    return new Intl.Locale(tag).toString() === tag;
  } catch {
    return false;
  }
}

export function languageEntryIdsWithBlankLanguageIds(): string[] {
  return idsFor(languageEntries().filter(hasBlankLanguageId));
}

function hasBlankLanguageId(entry: LanguagesEntry): boolean {
  const isBlank = (language: LanguagesEntry["languages"][number]) =>
    language.id.trim() === "";

  return entry.languages.some(isBlank);
}

export function duplicateSkillGroupIds(): string[] {
  return repeatsIn(idsFor(resume.skillGroups));
}

export function skillGroupIdsWithBlankLabels(): string[] {
  const hasBlankLabel = (group: SkillGroup) => group.label.trim() === "";

  return idsFor(resume.skillGroups.filter(hasBlankLabel));
}

export function skillGroupIdsWithoutSkills(): string[] {
  const hasNoSkills = (group: SkillGroup) => group.skills.length === 0;

  return idsFor(resume.skillGroups.filter(hasNoSkills));
}

export function skillGroupIdsWithBlankSkills(): string[] {
  return idsFor(resume.skillGroups.filter(hasBlankSkill));
}

function hasBlankSkill(group: SkillGroup): boolean {
  const isBlank = (skill: string) => skill.trim() === "";

  return group.skills.some(isBlank);
}

export function skillGroupIdsWithDuplicateSkills(): string[] {
  return idsFor(resume.skillGroups.filter(hasDuplicateSkills));
}

function hasDuplicateSkills(group: SkillGroup): boolean {
  return repeatsIn(group.skills).length > 0;
}

export function skillGroupIdsWithUnknownEvidence(): string[] {
  return idsFor(resume.skillGroups.filter(hasUnknownEvidence));
}

function hasUnknownEvidence(group: SkillGroup): boolean {
  if (group.evidenceIds.length === 0) {
    return true;
  }

  const evidenceSourceIds = new Set(idsFor(datedEntries));
  const isUnknown = (id: string) => !evidenceSourceIds.has(id);

  return group.evidenceIds.some(isUnknown);
}
