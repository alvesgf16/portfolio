import type { TechnologyStack } from "@/types/domain/technology-stack";

/**
 * An empty selection matches every entry; otherwise any selected skill is enough.
 * Matching reads the entry's own technologies, not a skill group's evidenceIds: those are
 * group-level and link every entry, so they cannot tell entries apart.
 */
export function usesAnySelectedSkill(
  entry: TechnologyStack,
  selectedSkills: ReadonlySet<string>,
): boolean {
  const isSelected = (technology: string) => selectedSkills.has(technology);

  return selectedSkills.size === 0 || entry.technologies.some(isSelected);
}
