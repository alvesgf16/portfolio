import { within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  allGroupFixtures,
  badgeTonesByGroup,
  clickEverySkillToggle,
  everyBadgeListWraps,
  expectedBadgeTonesByGroup,
  expectedPressedStateBySkill,
  languagesFixture,
  practicesFixture,
  pressedStateBySkill,
  renderedBadgesInFirstGroup,
  renderedGroupLabels,
  renderedLogos,
  renderSkillGroupsList,
  skillsInOrder,
  skillsWithLogo,
  skillToggleTypes,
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

  it("renders a logo only for skills with a brand logo", () => {
    const container = renderSkillGroupsList([
      languagesFixture,
      practicesFixture,
    ]);

    expect(skillsWithLogo(container)).toEqual(languagesFixture.skills);
  });

  it("hides logos from assistive technology", () => {
    const container = renderSkillGroupsList();

    const ariaHidden = renderedLogos(container).map((logo) =>
      logo.getAttribute("aria-hidden"),
    );

    expect(ariaHidden).toEqual(["true", "true"]);
  });

  it("exposes each logo's brand colour for hover", () => {
    const container = renderSkillGroupsList();
    const brandColors = renderedLogos(container).map((logo) =>
      logo.style.getPropertyValue("--brand-color"),
    );

    expect(brandColors).toEqual(["#3178C6", "#F7DF1E"]);
  });

  it("renders every badge as a toggle button and no links", () => {
    const container = renderSkillGroupsList(allGroupFixtures);
    const skills = skillsInOrder(allGroupFixtures);

    expect(skillToggleTypes(container)).toEqual(skills.map(() => "button"));
    expect(within(container).queryByRole("link")).toBeNull();
  });

  it("reports each clicked skill to the toggle handler", () => {
    const onToggleSkill = vi.fn();
    const container = renderSkillGroupsList(allGroupFixtures, {
      onToggleSkill,
    });

    clickEverySkillToggle(container);

    expect(onToggleSkill.mock.calls).toEqual(
      skillsInOrder(allGroupFixtures).map((skill) => [skill]),
    );
  });

  it("marks only the selected skills as pressed", () => {
    const selectedSkills = new Set(["JavaScript", "Docker"]);
    const container = renderSkillGroupsList(allGroupFixtures, {
      selectedSkills,
    });

    expect(pressedStateBySkill(container)).toEqual(
      expectedPressedStateBySkill(allGroupFixtures, selectedSkills),
    );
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
});
