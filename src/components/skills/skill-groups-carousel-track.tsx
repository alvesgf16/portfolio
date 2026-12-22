import type { ReactNode } from "react";

import {
  carouselSlideClassName,
  carouselTrackOffset,
  type SlidePresence,
  slidePresence,
} from "@/components/skills/carousel-slide";
import { selectedGroupIndex } from "@/components/skills/selected-skill-group";
import { SkillGroupsList } from "@/components/skills/skill-groups-list";

import type { SkillGroup, SkillGroupId } from "@/types/domain/skill-group";

type SkillGroupsCarouselTrackProps = {
  groups: readonly SkillGroup[];
  selectedGroupId: SkillGroupId;
};

type CarouselViewportProps = {
  children: ReactNode;
};

type CarouselTrackProps = {
  offset: string;
  children: ReactNode;
};

type CarouselSlideProps = {
  group: SkillGroup;
  presence: SlidePresence;
};

type SlideFrameProps = {
  presence: SlidePresence;
  children: ReactNode;
};

const TRACK_MOTION_CLASS =
  "flex w-full transition-transform duration-300 ease-out motion-reduce:transition-none";

export function SkillGroupsCarouselTrack({
  groups,
  selectedGroupId,
}: SkillGroupsCarouselTrackProps) {
  const selectedIndex = selectedGroupIndex(groups, selectedGroupId);
  const offset = carouselTrackOffset(selectedIndex, groups.length);
  const toSlide = (group: SkillGroup) => (
    <CarouselSlide
      key={group.id}
      group={group}
      presence={slidePresence(
        selectedGroupIndex(groups, group.id),
        selectedIndex,
      )}
    />
  );

  return (
    <CarouselViewport>
      <CarouselTrack offset={offset}>{groups.map(toSlide)}</CarouselTrack>
    </CarouselViewport>
  );
}

function CarouselViewport({ children }: CarouselViewportProps) {
  return <div className="overflow-hidden">{children}</div>;
}

function CarouselTrack({ offset, children }: CarouselTrackProps) {
  return (
    <div
      className={TRACK_MOTION_CLASS}
      style={{ transform: offset }}
      data-carousel-track=""
    >
      {children}
    </div>
  );
}

function CarouselSlide({ group, presence }: CarouselSlideProps) {
  return (
    <SlideFrame presence={presence}>
      <SkillGroupsList groups={[group]} />
    </SlideFrame>
  );
}

function SlideFrame({ presence, children }: SlideFrameProps) {
  const hiddenFromAssistiveTech = presence === "selected" ? undefined : true;
  const visibility = presence === "concealed" ? "hidden" : "visible";

  return (
    <div
      className={carouselSlideClassName}
      style={{ visibility }}
      aria-hidden={hiddenFromAssistiveTech}
      inert={hiddenFromAssistiveTech}
      data-slide-presence={presence}
    >
      {children}
    </div>
  );
}
