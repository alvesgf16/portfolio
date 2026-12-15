import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  allGroupFixtures,
  badgeTonesByGroup,
  everyBadgeListWraps,
  expectedBadgeTonesByGroup,
  languagesFixture,
  practicesFixture,
  renderedBadgesInFirstGroup,
  renderedGroupLabels,
  renderSkillGroupsList,
  unknownGroupFixture,
} from "@/components/skills/skill-groups-list.harness";

describe("SkillGroupsList", () => {
  it("renders one list item per skill group", () => {
    const container = renderSkillGroupsList([
      languagesFixture,
      practicesFixture,
    ]);

    expect(container.querySelectorAll(":scope > ul > li")).toHaveLength(2);
  });

  it("renders nothing for an empty payload", () => {
    const container = renderSkillGroupsList([]);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders groups in content order", () => {
    const container = renderSkillGroupsList([
      practicesFixture,
      languagesFixture,
    ]);

    expect(renderedGroupLabels(container)).toEqual([
      practicesFixture.label,
      languagesFixture.label,
    ]);
  });

  it("renders the group label as a heading", () => {
    const container = renderSkillGroupsList();

    expect(
      within(container).getByRole("heading", {
        name: languagesFixture.label,
      }),
    ).toBeInTheDocument();
  });

  it("renders every badge in the group", () => {
    const container = renderSkillGroupsList();

    expect(renderedBadgesInFirstGroup(container)).toEqual(
      languagesFixture.skills,
    );
  });

  it("renders no buttons or links", () => {
    const container = renderSkillGroupsList();

    expect(within(container).queryByRole("button")).toBeNull();
    expect(within(container).queryByRole("link")).toBeNull();
  });

  it("applies each group's badge tone to every badge in that group", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    expect(badgeTonesByGroup(container, allGroupFixtures)).toEqual(
      expectedBadgeTonesByGroup(allGroupFixtures),
    );
  });

  it("wraps badges within each group", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    expect(everyBadgeListWraps(container, allGroupFixtures)).toBe(true);
  });

  it("throws for an unknown skill group id", () => {
    expect(() => renderSkillGroupsList([unknownGroupFixture])).toThrow(
      "Unknown skill group id: unknown-group",
    );
  });
});
