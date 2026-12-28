import type { SkillGroup } from "@/types/domain/skill-group";

export function groupRowClassName(
  group: SkillGroup,
  selectedSkills: ReadonlySet<string>,
): string {
  const isSelected = (skill: string) => selectedSkills.has(skill);
  const kept = group.skills.some(isSelected);

  return omittedFromFilteredPrint(selectedSkills, kept)
    ? "space-y-2 print-hidden"
    : "space-y-2";
}

export function badgeItemClassName(
  selectedSkills: ReadonlySet<string>,
  selected: boolean,
): string {
  return omittedFromFilteredPrint(selectedSkills, selected)
    ? "list-none print-hidden"
    : "list-none";
}

function omittedFromFilteredPrint(
  selectedSkills: ReadonlySet<string>,
  kept: boolean,
): boolean {
  return selectedSkills.size > 0 && !kept;
}
