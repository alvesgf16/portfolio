"use client";

import { type RefObject, useEffect } from "react";

const stickyNavOffsetProperty = "--sticky-nav-offset";

export function useStickyNavOffset(
  navRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => observeStickyNavOffset(navRef), [navRef]);
}

function observeStickyNavOffset(
  navRef: RefObject<HTMLElement | null>,
): () => void {
  const nav = navRef.current;

  if (nav === null) {
    return () => undefined;
  }

  const applyOffset = () => writeStickyNavOffset(nav);

  applyOffset();

  const observer = new ResizeObserver(applyOffset);

  observer.observe(nav);

  return () => stopObservingStickyNav(observer);
}

function writeStickyNavOffset(nav: HTMLElement): void {
  const offset = `${nav.getBoundingClientRect().height}px`;

  document.documentElement.style.setProperty(stickyNavOffsetProperty, offset);
}

function stopObservingStickyNav(observer: ResizeObserver): void {
  observer.disconnect();
  document.documentElement.style.removeProperty(stickyNavOffsetProperty);
}
