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

type BadgeProps = {
  skill: string;
  toneClassName: string;
};

type SkillBadgeGroupId =
  "languages" | "front-end" | "back-end-data" | "platforms-tools" | "practices";

const skillBadgeToneByGroupId: Record<SkillBadgeGroupId, string> = {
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
  if (!isSkillBadgeGroupId(groupId)) {
    throw new Error(`Unknown skill group id: ${groupId}`);
  }

  return skillBadgeToneByGroupId[groupId];
}

function isSkillBadgeGroupId(groupId: string): groupId is SkillBadgeGroupId {
  return Object.hasOwn(skillBadgeToneByGroupId, groupId);
}

function Badge({ skill, toneClassName }: BadgeProps) {
  return (
    <li className={`${toneClassName} text-small list-none px-2 py-0.5`}>
      {skill}
    </li>
  );
}
