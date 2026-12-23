import type { ReactNode } from "react";

import { SkillBadge } from "@/components/skills/skill-badge";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

type SkillGroupsListProps = {
  groups: readonly SkillGroup[];
  selectedSkills: ReadonlySet<string>;
  onToggleSkill: (skill: string) => void;
};

type GroupListProps = {
  children: ReactNode;
};

type SkillGroupRowProps = {
  group: SkillGroup;
  selectedSkills: ReadonlySet<string>;
  onToggleSkill: (skill: string) => void;
};

type GroupRowProps = {
  label: string;
  children: ReactNode;
};

const skillBadgeToneByGroupId: Record<SkillGroupId, string> = {
  languages: "bg-badge-languages text-badge-languages-fg",
  "front-end": "bg-badge-frontend text-badge-frontend-fg",
  "back-end-data": "bg-badge-backend text-badge-backend-fg",
  "platforms-tools": "bg-badge-platforms text-badge-platforms-fg",
  practices: "bg-badge-practices text-badge-practices-fg",
};

export function SkillGroupsList({
  groups,
  selectedSkills,
  onToggleSkill,
}: SkillGroupsListProps) {
  const toGroupRow = (group: SkillGroup) => (
    <SkillGroupRow
      key={group.id}
      group={group}
      selectedSkills={selectedSkills}
      onToggleSkill={onToggleSkill}
    />
  );

  return groups.length > 0 && <GroupList>{groups.map(toGroupRow)}</GroupList>;
}

function GroupList({ children }: GroupListProps) {
  return <ul className="space-y-4">{children}</ul>;
}

function SkillGroupRow({
  group,
  selectedSkills,
  onToggleSkill,
}: SkillGroupRowProps) {
  const toneClassName = skillBadgeToneByGroupId[group.id];
  const toBadge = (skill: string) => (
    <SkillBadge
      key={skill}
      skill={skill}
      toneClassName={toneClassName}
      selected={selectedSkills.has(skill)}
      onToggle={onToggleSkill}
    />
  );

  return <GroupRow label={group.label}>{group.skills.map(toBadge)}</GroupRow>;
}

function GroupRow({ label, children }: GroupRowProps) {
  return (
    <li className="space-y-2">
      <h3 className="text-body font-semibold">{label}</h3>
      <ul className="flex list-none flex-wrap gap-2 p-0">{children}</ul>
    </li>
  );
}
