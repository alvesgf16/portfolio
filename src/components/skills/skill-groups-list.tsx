import type { CSSProperties, ReactNode } from "react";

import { type SkillLogo, skillLogoFor } from "@/lib/skill-logo";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";
import { skillGroupIds } from "@/types/domain/skill-group";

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

type BadgeItemProps = {
  toneClassName: string;
  children: ReactNode;
};

type SkillLogoIconProps = {
  logo: SkillLogo;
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
  const toneClassName = skillBadgeToneForGroupId(group.id);
  const toBadge = (skill: string) => (
    <Badge key={skill} skill={skill} toneClassName={toneClassName} />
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

function skillBadgeToneForGroupId(groupId: string): string {
  if (!isSkillGroupId(groupId)) {
    throw new Error(`Unknown skill group id: ${groupId}`);
  }

  return skillBadgeToneByGroupId[groupId];
}

function isSkillGroupId(groupId: string): groupId is SkillGroupId {
  return (skillGroupIds as readonly string[]).includes(groupId);
}

function Badge({ skill, toneClassName }: BadgeProps) {
  const logo = skillLogoFor(skill);

  return (
    <BadgeItem toneClassName={toneClassName}>
      {logo && <SkillLogoIcon logo={logo} />}
      {skill}
    </BadgeItem>
  );
}

function BadgeItem({ toneClassName, children }: BadgeItemProps) {
  return (
    <li
      className={`${toneClassName} text-small group inline-flex list-none items-center gap-1.5 px-2 py-0.5`}
    >
      {children}
    </li>
  );
}

function SkillLogoIcon({ logo }: SkillLogoIconProps) {
  const brandColorStyle = { "--brand-color": logo.brandColor } as CSSProperties;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      style={brandColorStyle}
      className="size-3.5 shrink-0 fill-current transition-colors group-hover:text-(--brand-color) motion-reduce:transition-none"
    >
      <path d={logo.svgPath} />
    </svg>
  );
}
