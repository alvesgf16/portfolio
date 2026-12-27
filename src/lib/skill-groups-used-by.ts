import type { SkillGroup } from "@/types/domain/skill-group";
import type { TechnologyStack } from "@/types/domain/technology-stack";

/**
 * Offers only skills listed in the given entries' technologies, so every offered filter matches
 * an entry. A group's evidenceIds only links that group to related entries.
 */
export function skillGroupsUsedBy(
  groups: readonly SkillGroup[],
  entries: readonly TechnologyStack[],
): SkillGroup[] {
  const usedSkills = new Set(entries.flatMap(toTechnologies));
  const isUsed = (skill: string) => usedSkills.has(skill);
  const toUsedSkillsOnly = (group: SkillGroup) => ({
    ...group,
    skills: group.skills.filter(isUsed),
  });
  const hasSkills = (group: SkillGroup) => group.skills.length > 0;

  return groups.map(toUsedSkillsOnly).filter(hasSkills);
}

function toTechnologies(entry: TechnologyStack): readonly string[] {
  return entry.technologies;
}
