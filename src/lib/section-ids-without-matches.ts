import { usesAnySelectedSkill } from "@/lib/uses-any-selected-skill";

import type {
  EntriesBySectionId,
  TechnologyStack,
} from "@/types/domain/technology-stack";

/** Selected skills that no entry uses are ignored, so they never hide a section. */
export function sectionIdsWithoutMatches(
  entriesBySectionId: EntriesBySectionId,
  selectedSkills: ReadonlySet<string>,
): ReadonlySet<string> {
  const matchableSkills = selectedSkillsUsedBy(
    Object.values(entriesBySectionId).flat(),
    selectedSkills,
  );

  if (matchableSkills.size === 0) {
    return new Set();
  }

  return sectionIdsWithoutMatchableSkills(entriesBySectionId, matchableSkills);
}

function selectedSkillsUsedBy(
  entries: readonly TechnologyStack[],
  selectedSkills: ReadonlySet<string>,
): ReadonlySet<string> {
  const technologies = new Set(entries.flatMap((entry) => entry.technologies));

  return new Set(
    [...selectedSkills].filter((skill) => technologies.has(skill)),
  );
}

function sectionIdsWithoutMatchableSkills(
  entriesBySectionId: EntriesBySectionId,
  matchableSkills: ReadonlySet<string>,
): ReadonlySet<string> {
  const usesSelectedSkill = (entry: TechnologyStack) =>
    usesAnySelectedSkill(entry, matchableSkills);
  const hasNoMatch = ([, entries]: [string, readonly TechnologyStack[]]) =>
    !entries.some(usesSelectedSkill);
  const toSectionId = ([sectionId]: [string, readonly TechnologyStack[]]) =>
    sectionId;

  return new Set(
    Object.entries(entriesBySectionId).filter(hasNoMatch).map(toSectionId),
  );
}
