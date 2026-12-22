import type { ReactNode } from "react";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

type SkillGroupsCarouselTabsProps = {
  groups: readonly SkillGroup[];
  selectedGroupId: SkillGroupId;
  onSelect: (groupId: SkillGroupId) => void;
};

type TabListProps = {
  children: ReactNode;
};

type GroupTabProps = {
  group: SkillGroup;
  selected: boolean;
  onSelect: (groupId: SkillGroupId) => void;
};

export function SkillGroupsCarouselTabs({
  groups,
  selectedGroupId,
  onSelect,
}: SkillGroupsCarouselTabsProps) {
  const toTab = (group: SkillGroup) => (
    <GroupTab
      key={group.id}
      group={group}
      selected={group.id === selectedGroupId}
      onSelect={onSelect}
    />
  );

  return <TabList>{groups.map(toTab)}</TabList>;
}

function TabList({ children }: TabListProps) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

function GroupTab({ group, selected, onSelect }: GroupTabProps) {
  const selectThisGroup = () => {
    onSelect(group.id);
  };
  const toneClassName = selected
    ? "border-foreground underline"
    : "text-muted border-border";

  return (
    <button
      type="button"
      className={`text-small border px-2 py-1 ${toneClassName}`}
      aria-pressed={selected}
      onClick={selectThisGroup}
    >
      {group.label}
    </button>
  );
}
