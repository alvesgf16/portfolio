import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

export type SkillGroupSelection =
  | { outcome: "found"; group: SkillGroup }
  | { outcome: "missing"; selectedGroupId: SkillGroupId };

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
): SkillGroupSelection {
  const matchesSelectedId = (group: SkillGroup) => group.id === selectedGroupId;
  const selectedGroup = groups.find(matchesSelectedId);

  if (selectedGroup === undefined) {
    return { outcome: "missing", selectedGroupId };
  }

  return { outcome: "found", group: selectedGroup };
}
