import { describe, expect, it } from "vitest";

import {
  groupTabLabels,
  languagesFixture,
  practicesFixture,
  renderSkillGroupsCarousel,
  twoGroupFixtures,
  visibleGroupHeading,
  visibleSkill,
} from "@/components/skills/skill-groups-carousel.harness";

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

  it("renders nothing for an empty payload", () => {
    const container = renderSkillGroupsCarousel([]);

    expect(container).toBeEmptyDOMElement();
  });
});
