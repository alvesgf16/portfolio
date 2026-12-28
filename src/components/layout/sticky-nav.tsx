"use client";

import { useRef } from "react";

import { useStickyNavOffset } from "@/components/layout/use-sticky-nav-offset";
import { useHiddenSectionIds } from "@/components/shared/skill-filter/use-hidden-section-ids";

import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

type StickyNavProps = {
  anchors: readonly StickyNavAnchor[];
};

export function StickyNav({ anchors }: StickyNavProps) {
  const hiddenSectionIds = useHiddenSectionIds();
  const navRef = useRef<HTMLElement>(null);

  useStickyNavOffset(navRef);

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
      ref={navRef}
      aria-label="Page"
      className="border-border bg-background text-nav min-h-nav sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-b py-2"
    >
      {anchors.filter(isShown).map(toAnchorLink)}
    </nav>
  );
}
