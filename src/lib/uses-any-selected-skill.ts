import type { TechnologyStack } from "@/types/domain/technology-stack";

/** An empty selection matches every entry; otherwise any selected skill is enough. */
export function usesAnySelectedSkill(
  entry: TechnologyStack,
  selectedSkills: ReadonlySet<string>,
): boolean {
  const isSelected = (technology: string) => selectedSkills.has(technology);

  return selectedSkills.size === 0 || entry.technologies.some(isSelected);
}
