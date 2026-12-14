import type { ReactNode } from "react";

import type { SkillGroup } from "@/types/domain/skill-group";

type SkillGroupsListProps = {
  groups: readonly SkillGroup[];
};

type GroupListProps = {
  children: ReactNode;
};

type SkillGroupRowProps = {
  group: SkillGroup;
};

export function SkillGroupsList({ groups }: SkillGroupsListProps) {
  if (groups.length === 0) {
    return null;
  }

  const toGroupRow = (group: SkillGroup) => (
    <SkillGroupRow key={group.id} group={group} />
  );

  return <GroupList>{groups.map(toGroupRow)}</GroupList>;
}

function GroupList({ children }: GroupListProps) {
  return <ul className="space-y-4">{children}</ul>;
}

function SkillGroupRow({ group }: SkillGroupRowProps) {
  const toBadge = (skill: string) => (
    <li key={skill} className="bg-spotlight text-small list-none px-2 py-0.5">
      {skill}
    </li>
  );

  return (
    <li className="space-y-2">
      <h3 className="text-body font-semibold">{group.label}</h3>
      <ul className="flex list-none flex-wrap gap-2 p-0">
        {group.skills.map(toBadge)}
      </ul>
    </li>
  );
}
