import { afterEach, describe, expect, it, vi } from "vitest";

import {
  advanceCarouselTime,
  allGroupFixtures,
  carouselTrack,
  clickGroupTab,
  clickNextControl,
  clickPreviousControl,
  groupTab,
  groupTabLabels,
  languagesFixture,
  nextControl,
  practicesFixture,
  pressedTabLabels,
  previousControl,
  renderSkillGroupsCarousel,
  slidePresenceForGroup,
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

  it("peeks the next group on load", () => {
    const container = renderSkillGroupsCarousel(allGroupFixtures);

    expect(slidePresenceForGroup(container, "Front-end")).toBe("peek");
    expect(visibleSkill(container, "React")).toBeVisible();
  });

  it("conceals groups that are not selected or adjacent", () => {
    const container = renderSkillGroupsCarousel(allGroupFixtures);

    expect(slidePresenceForGroup(container, "Back-end & data")).toBe(
      "concealed",
    );
    expect(visibleSkill(container, "Node.js")).not.toBeVisible();
  });

  it("shows the matching group when its tab is clicked", () => {
    const container = renderSkillGroupsCarousel(twoGroupFixtures);

    clickGroupTab(container, practicesFixture.label);

    expect(
      visibleGroupHeading(container, practicesFixture.label),
    ).toBeVisible();
    expect(visibleSkill(container, "Code reviews")).toBeVisible();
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

  it("moves to the next group when next is activated", () => {
    const container = renderSkillGroupsCarousel(allGroupFixtures);

    clickNextControl(container);

    expect(visibleGroupHeading(container, "Front-end")).toBeVisible();
    expect(visibleSkill(container, "React")).toBeVisible();
    expect(pressedTabLabels(container)).toEqual(["Front-end"]);
  });

  it("moves to the previous group when previous is activated", () => {
    const container = renderSkillGroupsCarousel(allGroupFixtures);

    clickNextControl(container);
    clickPreviousControl(container);

    expect(
      visibleGroupHeading(container, languagesFixture.label),
    ).toBeVisible();
    expect(pressedTabLabels(container)).toEqual([languagesFixture.label]);
  });

  it("stops previous on the first group", () => {
    const container = renderSkillGroupsCarousel(allGroupFixtures);

    expect(previousControl(container)).toBeDisabled();

    clickPreviousControl(container);

    expect(
      visibleGroupHeading(container, languagesFixture.label),
    ).toBeVisible();
  });

  it("stops next on the last group", () => {
    const container = renderSkillGroupsCarousel(allGroupFixtures);

    clickGroupTab(container, practicesFixture.label);

    expect(nextControl(container)).toBeDisabled();

    clickNextControl(container);

    expect(
      visibleGroupHeading(container, practicesFixture.label),
    ).toBeVisible();
  });

  it("walks through every group with next", () => {
    const container = renderSkillGroupsCarousel(allGroupFixtures);

    clickNextControl(container);
    expect(visibleGroupHeading(container, "Front-end")).toBeVisible();

    clickNextControl(container);
    expect(visibleGroupHeading(container, "Back-end & data")).toBeVisible();

    clickNextControl(container);
    expect(visibleGroupHeading(container, "Platforms & tools")).toBeVisible();

    clickNextControl(container);
    expect(
      visibleGroupHeading(container, practicesFixture.label),
    ).toBeVisible();
  });

  it("slides with motion and skips it when reduced", () => {
    const track = carouselTrack(renderSkillGroupsCarousel(allGroupFixtures));

    expect(track?.className).toContain("transition-transform");
    expect(track?.className).toContain("motion-reduce:transition-none");
  });
});
