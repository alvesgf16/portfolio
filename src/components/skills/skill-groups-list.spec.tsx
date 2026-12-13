import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  languagesFixture,
  practicesFixture,
  renderedBadgesInFirstGroup,
  renderedGroupLabels,
  renderSkillGroupsList,
} from "@/components/skills/skill-groups-list.harness";

describe("SkillGroupsList", () => {
  it("renders one list item per skill group", () => {
    const container = renderSkillGroupsList([
      languagesFixture,
      practicesFixture,
    ]);

    expect(container.querySelectorAll(":scope > ul > li")).toHaveLength(2);
  });

  it("renders no groups for an empty payload", () => {
    const container = renderSkillGroupsList([]);

    expect(container.querySelectorAll(":scope > ul > li")).toHaveLength(0);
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
      languagesFixture.items,
    );
  });

  it("renders no buttons or links", () => {
    const container = renderSkillGroupsList();

    expect(within(container).queryByRole("button")).toBeNull();
    expect(within(container).queryByRole("link")).toBeNull();
  });
});
