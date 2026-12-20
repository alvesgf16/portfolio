import { afterEach, describe, expect, it, vi } from "vitest";

import {
  advanceCarouselTime,
  clickGroupTab,
  groupTab,
  groupTabLabels,
  languagesFixture,
  practicesFixture,
  pressedTabLabels,
  renderSkillGroupsCarousel,
  twoGroupFixtures,
  visibleGroupHeading,
  visibleSkill,
} from "@/components/skills/skill-groups-carousel.harness";

afterEach(() => {
  vi.useRealTimers();
});

describe("SkillGroupsCarousel", () => {
  it("renders a tab for every skill group in content order", () => {
    const container = renderSkillGroupsCarousel(twoGroupFixtures);

    expect(groupTabLabels(container)).toEqual([
      languagesFixture.label,
      practicesFixture.label,
    ]);
  });

  it("shows the first group on load", () => {
    const container = renderSkillGroupsCarousel(twoGroupFixtures);

    expect(
      visibleGroupHeading(container, languagesFixture.label),
    ).toBeVisible();
    expect(visibleSkill(container, "TypeScript")).toBeVisible();
  });

  it("hides every group except the first on load", () => {
    const container = renderSkillGroupsCarousel(twoGroupFixtures);

    expect(
      visibleGroupHeading(container, practicesFixture.label),
    ).not.toBeInTheDocument();
    expect(visibleSkill(container, "Code reviews")).not.toBeInTheDocument();
  });

  it("shows the matching group when its tab is clicked", () => {
    const container = renderSkillGroupsCarousel(twoGroupFixtures);

    clickGroupTab(container, practicesFixture.label);

    expect(
      visibleGroupHeading(container, practicesFixture.label),
    ).toBeVisible();
    expect(visibleSkill(container, "Code reviews")).toBeVisible();
    expect(
      visibleGroupHeading(container, languagesFixture.label),
    ).not.toBeInTheDocument();
  });

  it("marks only the selected group tab as pressed", () => {
    const container = renderSkillGroupsCarousel(twoGroupFixtures);

    clickGroupTab(container, practicesFixture.label);

    expect(pressedTabLabels(container)).toEqual([practicesFixture.label]);
  });

  it("keeps the first group visible when time passes without a click", () => {
    vi.useFakeTimers();

    const container = renderSkillGroupsCarousel(twoGroupFixtures);

    advanceCarouselTime(10_000);

    expect(
      visibleGroupHeading(container, languagesFixture.label),
    ).toBeVisible();
    expect(visibleSkill(container, "TypeScript")).toBeVisible();
    expect(
      visibleGroupHeading(container, practicesFixture.label),
    ).not.toBeInTheDocument();
    expect(visibleSkill(container, "Code reviews")).not.toBeInTheDocument();
    expect(pressedTabLabels(container)).toEqual([languagesFixture.label]);
  });

  it("uses real buttons so a tab click can switch groups", () => {
    const tab = groupTab(
      renderSkillGroupsCarousel(twoGroupFixtures),
      languagesFixture.label,
    );

    expect(tab.tagName).toBe("BUTTON");
    expect(tab).toHaveAttribute("type", "button");
  });

  it("renders nothing for an empty payload", () => {
    const container = renderSkillGroupsCarousel([]);

    expect(container).toBeEmptyDOMElement();
  });
});
