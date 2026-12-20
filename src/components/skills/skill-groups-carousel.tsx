"use client";

import { type ReactNode, useState } from "react";

import {
  firstGroup,
  selectedGroupFrom,
} from "@/components/skills/selected-skill-group";
import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

type SkillGroupsCarouselProps = {
  groups: readonly SkillGroup[];
};

type CarouselProps = {
  groups: readonly SkillGroup[];
};

type CarouselShellProps = {
  children: ReactNode;
};

type GroupTabsProps = {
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

type VisibleGroupProps = {
  group: SkillGroup;
};

export function SkillGroupsCarousel({ groups }: SkillGroupsCarouselProps) {
  return groups.length > 0 && <Carousel groups={groups} />;
}

function Carousel({ groups }: CarouselProps) {
  const initialGroupId = firstGroup(groups).id;
  const [selectedGroupId, setSelectedGroupId] = useState(initialGroupId);
  const selection = selectedGroupFrom(groups, selectedGroupId);
  const selectedGroup =
    selection.outcome === "found" ? selection.group : firstGroup(groups);
  const selectGroup = (groupId: SkillGroupId) => {
    setSelectedGroupId(groupId);
  };

  return (
    <CarouselShell>
      <GroupTabs
        groups={groups}
        selectedGroupId={selectedGroup.id}
        onSelect={selectGroup}
      />
      <VisibleGroup group={selectedGroup} />
    </CarouselShell>
  );
}

function CarouselShell({ children }: CarouselShellProps) {
  return <div className="space-y-4">{children}</div>;
}

function GroupTabs({ groups, selectedGroupId, onSelect }: GroupTabsProps) {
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

function VisibleGroup({ group }: VisibleGroupProps) {
  return <SkillGroupsList groups={[group]} />;
}
