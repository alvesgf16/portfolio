"use client";

import type { ReactNode } from "react";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";
import {
  badgeItemClassName,
  groupRowClassName,
} from "@/components/skills/filtered-print-class-names";
import { SkillLogoIcon } from "@/components/skills/skill-logo-icon";

import { skillLogoFor } from "@/lib/skill-logo";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

type SkillGroupsListProps = {
  groups: readonly SkillGroup[];
};

type GroupListProps = {
  children: ReactNode;
};

type SkillGroupRowProps = {
  group: SkillGroup;
};

type BadgeProps = {
  skill: string;
  toneClassName: string;
};

type BadgeToggleProps = {
  toneClassName: string;
  selected: boolean;
  itemClassName: string;
  onToggle: () => void;
  children: ReactNode;
};

const skillBadgeToneByGroupId: Record<SkillGroupId, string> = {
  languages: "bg-badge-languages text-badge-languages-fg",
  "front-end": "bg-badge-frontend text-badge-frontend-fg",
  "back-end-data": "bg-badge-backend text-badge-backend-fg",
  "platforms-tools": "bg-badge-platforms text-badge-platforms-fg",
  practices: "bg-badge-practices text-badge-practices-fg",
};

export function SkillGroupsList({ groups }: SkillGroupsListProps) {
  const toGroupRow = (group: SkillGroup) => (
    <SkillGroupRow key={group.id} group={group} />
  );

  return groups.length > 0 && <GroupList>{groups.map(toGroupRow)}</GroupList>;
}

function GroupList({ children }: GroupListProps) {
  return <ul className="space-y-4">{children}</ul>;
}

function SkillGroupRow({ group }: SkillGroupRowProps) {
  const { selectedSkills } = useSkillFilter();
  const toneClassName = skillBadgeToneByGroupId[group.id];
  const toBadge = (skill: string) => (
    <Badge key={skill} skill={skill} toneClassName={toneClassName} />
  );

  return (
    <li className={groupRowClassName(group, selectedSkills)}>
      <h3 className="text-body font-semibold">{group.label}</h3>
      <ul className="flex list-none flex-wrap gap-2 p-0">
        {group.skills.map(toBadge)}
      </ul>
    </li>
  );
}

function Badge({ skill, toneClassName }: BadgeProps) {
  const { selectedSkills, toggleSkill } = useSkillFilter();
  const logo = skillLogoFor(skill);
  const selected = selectedSkills.has(skill);

  return (
    <BadgeToggle
      toneClassName={toneClassName}
      selected={selected}
      itemClassName={badgeItemClassName(selectedSkills, selected)}
      onToggle={() => toggleSkill(skill)}
    >
      {logo && <SkillLogoIcon logo={logo} />}
      {skill}
    </BadgeToggle>
  );
}

function BadgeToggle({
  toneClassName,
  selected,
  itemClassName,
  onToggle,
  children,
}: BadgeToggleProps) {
  return (
    <li className={itemClassName}>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onToggle}
        className={`${toneClassName} text-nav group aria-pressed:ring-foreground inline-flex cursor-pointer items-center gap-1.5 border border-current px-2 py-0.5 aria-pressed:font-semibold aria-pressed:ring-2 aria-pressed:ring-inset`}
      >
        {children}
      </button>
    </li>
  );
}
