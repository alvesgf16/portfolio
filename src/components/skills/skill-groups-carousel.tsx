"use client";

import { type ReactNode, useState } from "react";

import {
  canMoveToNext,
  canMoveToPrevious,
  firstGroup,
  nextGroup,
  previousGroup,
  selectedGroupFrom,
} from "@/components/skills/selected-skill-group";
import { SkillGroupsCarouselControls } from "@/components/skills/skill-groups-carousel-controls";
import { SkillGroupsCarouselTabs } from "@/components/skills/skill-groups-carousel-tabs";
import { SkillGroupsCarouselTrack } from "@/components/skills/skill-groups-carousel-track";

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
  const selectPrevious = () => {
    selectGroup(previousGroup(groups, selectedGroup.id).id);
  };
  const selectNext = () => {
    selectGroup(nextGroup(groups, selectedGroup.id).id);
  };

  return (
    <CarouselShell>
      <SkillGroupsCarouselTabs
        groups={groups}
        selectedGroupId={selectedGroup.id}
        onSelect={selectGroup}
      />
      <SkillGroupsCarouselTrack
        groups={groups}
        selectedGroupId={selectedGroup.id}
      />
      <SkillGroupsCarouselControls
        canMoveToPrevious={canMoveToPrevious(groups, selectedGroup.id)}
        canMoveToNext={canMoveToNext(groups, selectedGroup.id)}
        onPrevious={selectPrevious}
        onNext={selectNext}
      />
    </CarouselShell>
  );
}

function CarouselShell({ children }: CarouselShellProps) {
  return <div className="space-y-4">{children}</div>;
}
