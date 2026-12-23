import { usesAnySelectedSkill } from "@/lib/uses-any-selected-skill";

import type {
  EntriesBySectionId,
  TechnologyStack,
} from "@/types/domain/technology-stack";

export function sectionIdsWithoutMatches(
  entriesBySectionId: EntriesBySectionId,
  selectedSkills: ReadonlySet<string>,
): ReadonlySet<string> {
  const usesSelectedSkill = (entry: TechnologyStack) =>
    usesAnySelectedSkill(entry, selectedSkills);
  const hasNoMatch = ([, entries]: [string, readonly TechnologyStack[]]) =>
    !entries.some(usesSelectedSkill);
  const toSectionId = ([sectionId]: [string, readonly TechnologyStack[]]) =>
    sectionId;

  return new Set(
    Object.entries(entriesBySectionId).filter(hasNoMatch).map(toSectionId),
  );
}
