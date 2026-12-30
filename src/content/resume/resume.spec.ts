import { describe, expect, it } from "vitest";

import { resume } from "@/content/resume/resume";
import {
  duplicateAdditionalIds,
  duplicateDisclosureSubjects,
  duplicateEducationIds,
  duplicateExpandedBulletIdFixture,
  duplicateExperienceIds,
  duplicateSkillGroupIds,
  educationIdsEndingBeforeStart,
  educationIdsWithBlankNames,
  entryIdsEndingBeforeStart,
  entryIdsWithDuplicateBulletIds,
  entryIdsWithoutHttpsUrl,
  entryIdsWithoutVisibleBullets,
  expandedBulletCountsFor,
  hasDuplicateBulletIds,
  isCanonicalLocale,
  isHttpsUrlWithHost,
  languageEntryIdsWithBlankLanguageIds,
  languageEntryIdsWithBlankLocales,
  languageEntryIdsWithBlankNames,
  languageEntryIdsWithDuplicateLanguageIds,
  languageEntryIdsWithDuplicateLocales,
  languageEntryIdsWithInvalidLocales,
  namedLanguageLocales,
  projectIds,
  skillGroupIdsWithBlankLabels,
  skillGroupIdsWithBlankSkills,
  skillGroupIdsWithDuplicateSkills,
  skillGroupIdsWithoutSkills,
  skillGroupIdsWithUnknownEvidence,
  unformattableDates,
  volunteerIdsEndingBeforeStart,
} from "@/content/resume/resume.harness";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

describe("resume content", () => {
  it("keeps intro fields non-empty", () => {
    expect(resume.intro.name.trim()).not.toBe("");
    expect(resume.intro.title.trim()).not.toBe("");
    expect(resume.intro.location.trim()).not.toBe("");
  });

  it("exposes usable contact links", () => {
    expect(resume.contact.email).toMatch(emailPattern);
    expect(isHttpsUrlWithHost(resume.contact.linkedin)).toBe(true);
    expect(isHttpsUrlWithHost(resume.contact.github)).toBe(true);
  });

  it("keeps the print phone number non-blank", () => {
    expect(resume.contact.phone.trim()).not.toBe("");
  });

  it("rejects malformed urls without throwing", () => {
    expect(isHttpsUrlWithHost("not-a-url")).toBe(false);
  });

  it("rejects underscore locales and non-canonical casing", () => {
    expect(isCanonicalLocale("en_US")).toBe(false);
    expect(isCanonicalLocale("en-us")).toBe(false);
    expect(isCanonicalLocale("")).toBe(false);
  });

  it("formats every experience and project date as year-month", () => {
    expect(unformattableDates()).toEqual([]);
  });

  it("ends every experience and project entry on or after its start", () => {
    expect(entryIdsEndingBeforeStart()).toEqual([]);
  });

  it("provides a non-empty summary", () => {
    expect(resume.summary.trim()).not.toBe("");
  });

  it("includes at least one experience entry", () => {
    expect(resume.experience.length).toBeGreaterThan(0);
  });

  it("gives every experience entry a unique id", () => {
    expect(duplicateExperienceIds()).toEqual([]);
  });

  it("gives every disclosure a unique subject", () => {
    expect(duplicateDisclosureSubjects()).toEqual([]);
  });

  it("links every experience and project entry over https", () => {
    expect(entryIdsWithoutHttpsUrl()).toEqual([]);
  });

  it("gives every experience and project entry a visible bullet", () => {
    expect(entryIdsWithoutVisibleBullets()).toEqual([]);
  });

  it("gives every experience and project bullet an id unique within its entry", () => {
    expect(entryIdsWithDuplicateBulletIds()).toEqual([]);
  });

  it("flags an expanded bullet that repeats a visible bullet id", () => {
    expect(hasDuplicateBulletIds(duplicateExpandedBulletIdFixture)).toBe(true);
  });

  it("gives the single neo experience entry expanded bullets", () => {
    const [onlyNeoCount, ...extraNeoCounts] = expandedBulletCountsFor("neo");

    expect(extraNeoCounts).toEqual([]);
    expect(onlyNeoCount).toBeGreaterThan(0);
  });

  it("gives the single scuba project entry expanded bullets", () => {
    const [onlyScubaCount, ...extraScubaCounts] =
      expandedBulletCountsFor("scuba");

    expect(extraScubaCounts).toEqual([]);
    expect(onlyScubaCount).toBeGreaterThan(0);
  });

  it("selects a project that exists in the projects list", () => {
    expect(projectIds()).toContain(resume.selectedProjectId);
  });

  it("includes at least one education entry", () => {
    expect(resume.education.length).toBeGreaterThan(0);
  });

  it("gives every education entry a unique id", () => {
    expect(duplicateEducationIds()).toEqual([]);
  });

  it("names the institution and credential of every education entry", () => {
    expect(educationIdsWithBlankNames()).toEqual([]);
  });

  it("ends every education entry on or after its start", () => {
    expect(educationIdsEndingBeforeStart()).toEqual([]);
  });

  it("gives every additional entry a unique id", () => {
    expect(duplicateAdditionalIds()).toEqual([]);
  });

  it("ends every volunteer entry on or after its start", () => {
    expect(volunteerIdsEndingBeforeStart()).toEqual([]);
  });

  it("names every spoken language under its locale", () => {
    expect(namedLanguageLocales()).toEqual(["en-CA", "pt-BR", "fr-CA"]);
  });

  it("keeps every spoken language name non-blank", () => {
    expect(languageEntryIdsWithBlankNames()).toEqual([]);
  });

  it("keeps every spoken language locale non-blank", () => {
    expect(languageEntryIdsWithBlankLocales()).toEqual([]);
  });

  it("keeps every spoken language locale as a canonical BCP 47 tag", () => {
    expect(languageEntryIdsWithInvalidLocales()).toEqual([]);
  });

  it("keeps every spoken language id non-blank", () => {
    expect(languageEntryIdsWithBlankLanguageIds()).toEqual([]);
  });

  it("keeps spoken language locales unique within each languages entry", () => {
    expect(languageEntryIdsWithDuplicateLocales()).toEqual([]);
  });

  it("gives every spoken language an id unique within its languages entry", () => {
    expect(languageEntryIdsWithDuplicateLanguageIds()).toEqual([]);
  });

  it("includes at least one skill group", () => {
    expect(resume.skillGroups.length).toBeGreaterThan(0);
  });

  it("gives every skill group a unique id", () => {
    expect(duplicateSkillGroupIds()).toEqual([]);
  });

  it("labels every skill group", () => {
    expect(skillGroupIdsWithBlankLabels()).toEqual([]);
  });

  it("gives every skill group at least one skill", () => {
    expect(skillGroupIdsWithoutSkills()).toEqual([]);
  });

  it("keeps every skill non-blank", () => {
    expect(skillGroupIdsWithBlankSkills()).toEqual([]);
  });

  it("keeps skills unique within each group", () => {
    expect(skillGroupIdsWithDuplicateSkills()).toEqual([]);
  });

  it("points every skill group at known experience or project evidence", () => {
    expect(skillGroupIdsWithUnknownEvidence()).toEqual([]);
  });
});
