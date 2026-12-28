import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  installStickyNavMeasure,
  pageNavIn,
  renderStickyNav,
  restoreStickyNavMeasure,
  setStickyNavHeight,
  stickyNavOffset,
} from "@/components/layout/sticky-nav.harness";

describe("StickyNav", () => {
  beforeEach(() => {
    installStickyNavMeasure(60);
  });

  afterEach(() => {
    restoreStickyNavMeasure();
  });

  it("sets the page scroll offset from the sticky nav height", () => {
    const { container } = renderStickyNav();

    expect(pageNavIn(container)).toBeInTheDocument();
    expect(stickyNavOffset()).toBe("60px");
  });

  it("updates the page scroll offset when the sticky nav height changes", () => {
    renderStickyNav();
    setStickyNavHeight(213);

    expect(stickyNavOffset()).toBe("213px");
  });

  it("clears the page scroll offset when the sticky nav unmounts", () => {
    const { unmount } = renderStickyNav();

    unmount();

    expect(stickyNavOffset()).toBe("");
  });
});
