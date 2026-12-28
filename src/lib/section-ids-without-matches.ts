import { usesAnySelectedSkill } from "@/lib/uses-any-selected-skill";

import type { TechnologyStack } from "@/types/domain/technology-stack";

type EntriesBySectionId = Readonly<Record<string, readonly TechnologyStack[]>>;

/** Selected skills that no entry uses never hide a section. */
export function sectionIdsWithoutMatches(
  entriesBySectionId: EntriesBySectionId,
  selectedSkills: ReadonlySet<string>,
): ReadonlySet<string> {
  const sections = Object.entries(entriesBySectionId);
  const matches = (entry: TechnologyStack) =>
    usesAnySelectedSkill(entry, selectedSkills);
  const isHidden = ([, entries]: [string, readonly TechnologyStack[]]) =>
    !entries.some(matches);
  const hiddenSections = sections.filter(isHidden);

  return new Set(
    selectedSkills.size === 0 || hiddenSections.length === sections.length
      ? []
      : hiddenSections.map(([id]) => id),
  );
}
