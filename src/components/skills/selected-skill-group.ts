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

export function selectedGroupIndex(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
): number {
  const matchesSelectedId = (group: SkillGroup) => group.id === selectedGroupId;
  const selectedIndex = groups.findIndex(matchesSelectedId);

  if (selectedIndex === -1) {
    return 0;
  }

  return selectedIndex;
}

export function canMoveToPrevious(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
): boolean {
  return selectedGroupIndex(groups, selectedGroupId) > 0;
}

export function canMoveToNext(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
): boolean {
  const lastIndex = groups.length - 1;

  return selectedGroupIndex(groups, selectedGroupId) < lastIndex;
}

export function previousGroup(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
): SkillGroup {
  return neighborGroup(groups, selectedGroupId, -1);
}

export function nextGroup(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
): SkillGroup {
  return neighborGroup(groups, selectedGroupId, 1);
}

function neighborGroup(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
  offset: number,
): SkillGroup {
  const neighborIndex = selectedGroupIndex(groups, selectedGroupId) + offset;
  const neighbor = groups[neighborIndex];

  if (neighbor === undefined) {
    return selectedGroupOrFirst(groups, selectedGroupId);
  }

  return neighbor;
}

function selectedGroupOrFirst(
  groups: readonly SkillGroup[],
  selectedGroupId: SkillGroupId,
): SkillGroup {
  const selection = selectedGroupFrom(groups, selectedGroupId);

  return selection.outcome === "found" ? selection.group : firstGroup(groups);
}
