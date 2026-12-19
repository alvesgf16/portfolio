import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

export function firstGroup(groups: readonly SkillGroup[]): SkillGroup {
  const group = groups[0];

  if (group === undefined) {
    throw new Error("Skill groups carousel requires at least one group");
  }

  return group;
}

export function selectedGroupFrom(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
): SkillGroup {
  const matchesSelectedId = (group: SkillGroup) => group.id === selectedGroupId;
  const selectedGroup = groups.find(matchesSelectedId);

  if (selectedGroup === undefined) {
    throw new Error(`Unknown skill group id: ${selectedGroupId}`);
  }

  return selectedGroup;
}
