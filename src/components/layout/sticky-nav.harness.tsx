import { render, within } from "@testing-library/react";

import { StickyNav } from "@/components/layout/sticky-nav";

import type { StickyNavAnchor } from "@/types/ui/sticky-nav-anchor";

const stickyNavAnchors: readonly StickyNavAnchor[] = [
  { href: "#summary", label: "Summary" },
];

const stickyNavOffsetProperty = "--sticky-nav-offset";

let navHeight = 60;
let resizeCallback: ResizeObserverCallback | undefined;
const originalGetBoundingClientRect =
  HTMLElement.prototype.getBoundingClientRect;

export function installStickyNavMeasure(height: number): void {
  navHeight = height;
  resizeCallback = undefined;
  globalThis.ResizeObserver = ResizeObserverMock;
  HTMLElement.prototype.getBoundingClientRect = measuredNavRect;
}

export function restoreStickyNavMeasure(): void {
  HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  document.documentElement.style.removeProperty(stickyNavOffsetProperty);
}

export function setStickyNavHeight(height: number): void {
  navHeight = height;
  resizeCallback?.([], resizeObserver);
}

export function renderStickyNav() {
  return render(<StickyNav anchors={stickyNavAnchors} />);
}

export function stickyNavOffset(): string {
  return document.documentElement.style.getPropertyValue(
    stickyNavOffsetProperty,
  );
}

export function pageNavIn(container: HTMLElement): HTMLElement {
  return within(container).getByRole("navigation", { name: "Page" });
}

class ResizeObserverMock {
  constructor(callback: ResizeObserverCallback) {
    resizeCallback = callback;
  }

  observe(): void {}

  unobserve(): void {}

  disconnect(): void {
    resizeCallback = undefined;
  }
}

function measuredNavRect(this: HTMLElement): DOMRect {
  if (this.getAttribute("aria-label") === "Page") {
    return navRect(navHeight);
  }

  return originalGetBoundingClientRect.call(this);
}

function navRect(height: number): DOMRect {
  return { height } as DOMRect;
}

const resizeObserver = new ResizeObserverMock(() => undefined);
