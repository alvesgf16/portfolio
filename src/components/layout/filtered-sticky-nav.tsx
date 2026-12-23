"use client";

import { StickyNav } from "@/components/layout/sticky-nav";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

type FilteredStickyNavProps = {
  anchors: readonly StickyNavAnchor[];
};

export function FilteredStickyNav({ anchors }: FilteredStickyNavProps) {
  const { hiddenSectionIds } = useSkillFilter();
  const isShown = (anchor: StickyNavAnchor) =>
    !hiddenSectionIds.has(anchor.href.replace(/^#/, ""));

  return <StickyNav anchors={anchors.filter(isShown)} />;
}
