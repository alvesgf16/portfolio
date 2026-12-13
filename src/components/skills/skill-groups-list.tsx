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

type GroupItemProps = {
  children: ReactNode;
};

type GroupLabelProps = {
  label: string;
};

type BadgeListProps = {
  items: readonly string[];
};

type SkillBadgeProps = {
  label: string;
};

export function SkillGroupsList({ groups }: SkillGroupsListProps) {
  const toGroupRow = (group: SkillGroup) => (
    <SkillGroupRow key={group.id} group={group} />
  );

  return <GroupList>{groups.map(toGroupRow)}</GroupList>;
}

function GroupList({ children }: GroupListProps) {
  return <ul className="space-y-4">{children}</ul>;
}

function SkillGroupRow({ group }: SkillGroupRowProps) {
  return (
    <GroupItem>
      <GroupLabel label={group.label} />
      <BadgeList items={group.items} />
    </GroupItem>
  );
}

function GroupItem({ children }: GroupItemProps) {
  return <li className="space-y-2">{children}</li>;
}

function GroupLabel({ label }: GroupLabelProps) {
  return <h3 className="text-body font-semibold">{label}</h3>;
}

function BadgeList({ items }: BadgeListProps) {
  const toBadge = (item: string) => <SkillBadge key={item} label={item} />;

  return (
    <ul className="flex list-none flex-wrap gap-2 p-0">{items.map(toBadge)}</ul>
  );
}

function SkillBadge({ label }: SkillBadgeProps) {
  return (
    <li className="bg-spotlight text-small list-none px-2 py-0.5">{label}</li>
  );
}
