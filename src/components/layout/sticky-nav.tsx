"use client";

import { useHiddenSectionIds } from "@/components/shared/skill-filter/use-hidden-section-ids";

import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

type StickyNavProps = {
  anchors: readonly StickyNavAnchor[];
};

export function StickyNav({ anchors }: StickyNavProps) {
  const hiddenSectionIds = useHiddenSectionIds();
  const isShown = (anchor: StickyNavAnchor) =>
    !hiddenSectionIds.has(anchor.href.slice(1));
  const toAnchorLink = (anchor: StickyNavAnchor) => (
    <a
      key={anchor.href}
      href={anchor.href}
      className="shrink-0 hover:underline"
    >
      {anchor.label}
    </a>
  );

  return (
    <nav
      aria-label="Page"
      className="border-border bg-background text-nav h-nav sticky top-0 z-10 flex items-center gap-3 overflow-x-auto border-b"
    >
      {anchors.filter(isShown).map(toAnchorLink)}
    </nav>
  );
}
