import { usesAnySelectedSkill } from "@/lib/uses-any-selected-skill";

import type {
  EntriesBySectionId,
  TechnologyStack,
} from "@/types/domain/technology-stack";

type SectionEntries = [string, readonly TechnologyStack[]];

/** Selected skills that no entry uses are ignored, so they never hide a section. */
export function sectionIdsWithoutMatches(
  entriesBySectionId: EntriesBySectionId,
  selectedSkills: ReadonlySet<string>,
): ReadonlySet<string> {
  const sections = Object.entries(entriesBySectionId);
  const allEntries = Object.values(entriesBySectionId).flat();
  const usedSkills = new Set(allEntries.flatMap((entry) => entry.technologies));
  const matchableSkills = new Set(
    [...selectedSkills].filter((skill) => usedSkills.has(skill)),
  );
  const hasNoMatch = ([, entries]: SectionEntries) =>
    matchableSkills.size > 0 &&
    !entries.some((entry) => usesAnySelectedSkill(entry, matchableSkills));

  return new Set(sections.filter(hasNoMatch).map(([sectionId]) => sectionId));
}
