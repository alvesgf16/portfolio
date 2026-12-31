import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  allGroupFixtures,
  badgeComputedColoursForLogos,
  badgeTonesByGroup,
  clickSkills,
  everyBadgeListWraps,
  expectedBadgeTonesByGroup,
  groupLabelsKeptForPrint,
  languagesFixture,
  logoBrandColours,
  logoColoursOnFocus,
  logoColoursOnHover,
  logoComputedColours,
  practicesFixture,
  pressedSkills,
  printHiddenGroupLabels,
  printHiddenSkills,
  providerSelectedSkills,
  renderedBadgesInFirstGroup,
  renderedGroupLabels,
  renderedLogos,
  renderSkillGroupsList,
  skillsInOrder,
  skillsKeptForPrint,
  skillsWithLogo,
  skillToggleLabels,
  skillTogglesAreNativeButtons,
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

  it("keeps logos in the badge text colour until hover or focus", () => {
    const container = renderSkillGroupsList();

    expect(renderedLogos(container).length).toBeGreaterThan(0);
    expect(logoComputedColours(container)).toEqual(
      badgeComputedColoursForLogos(container),
    );
  });

  it("exposes each logo's brand colour for hover and focus", () => {
    const container = renderSkillGroupsList();
    const brandColors = renderedLogos(container).map((logo) =>
      logo.style.getPropertyValue("--brand-color"),
    );

    expect(brandColors).toEqual(["#3178C6", "#F7DF1E"]);
  });

  it("paints logos with the brand colour on badge hover and keyboard focus", () => {
    const container = renderSkillGroupsList();
    const brandColours = logoBrandColours(container);

    expect(renderedLogos(container).length).toBeGreaterThan(0);
    expect(logoColoursOnHover(container)).toEqual(brandColours);
    expect(logoColoursOnFocus(container)).toEqual(brandColours);
  });

  it("gives every skill toggle a current-colour border", () => {
    const toggles = renderSkillGroupsList(allGroupFixtures).querySelectorAll(
      "button[aria-pressed]",
    );
    const bordered = [...toggles].map((toggle) =>
      toggle.classList.contains("border-current"),
    );

    expect(bordered).toEqual(skillsInOrder(allGroupFixtures).map(() => true));
  });

  it("renders every badge as a toggle button and no links", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    expect(skillToggleLabels(container)).toEqual(
      skillsInOrder(allGroupFixtures),
    );
    expect(skillTogglesAreNativeButtons(container)).toBe(true);
    expect(within(container).queryByRole("link")).toBeNull();
  });

  it("starts with no skill selected", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    expect(pressedSkills(container)).toEqual([]);
    expect(providerSelectedSkills(container)).toEqual([]);
  });

  it("selects every clicked skill across groups", () => {
    const container = renderSkillGroupsList(allGroupFixtures);
    const skills = skillsInOrder(allGroupFixtures);

    clickSkills(container, skills);

    expect(pressedSkills(container)).toEqual(skills);
    expect(providerSelectedSkills(container)).toEqual(skills);
  });

  it("deselects a skill on a second click", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    clickSkills(container, ["TypeScript", "Docker", "TypeScript"]);

    expect(pressedSkills(container)).toEqual(["Docker"]);
    expect(providerSelectedSkills(container)).toEqual(["Docker"]);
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

  it("keeps every skill and group on screen after a selection", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    clickSkills(container, ["TypeScript"]);

    expect(skillToggleLabels(container)).toEqual(
      skillsInOrder(allGroupFixtures),
    );
    expect(renderedGroupLabels(container)).toEqual(
      allGroupFixtures.map((group) => group.label),
    );
  });

  it("marks no skill or group print-hidden while no skill is selected", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    expect(printHiddenSkills(container)).toEqual([]);
    expect(printHiddenGroupLabels(container)).toEqual([]);
    expect(skillsKeptForPrint(container)).toEqual(
      skillsInOrder(allGroupFixtures),
    );
    expect(groupLabelsKeptForPrint(container)).toEqual(
      allGroupFixtures.map((group) => group.label),
    );
  });

  it("marks unselected skills and empty groups print-hidden after a selection", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    clickSkills(container, ["TypeScript"]);

    expect(skillsKeptForPrint(container)).toEqual(["TypeScript"]);
    expect(printHiddenSkills(container)).toEqual(
      skillsInOrder(allGroupFixtures).filter((skill) => skill !== "TypeScript"),
    );
    expect(groupLabelsKeptForPrint(container)).toEqual([
      languagesFixture.label,
    ]);
    expect(printHiddenGroupLabels(container)).toEqual(
      allGroupFixtures
        .filter((group) => group.id !== languagesFixture.id)
        .map((group) => group.label),
    );
  });

  it("clears print-hidden marks when the selected skill is toggled off", () => {
    const container = renderSkillGroupsList(allGroupFixtures);

    clickSkills(container, ["TypeScript", "TypeScript"]);

    expect(printHiddenSkills(container)).toEqual([]);
    expect(printHiddenGroupLabels(container)).toEqual([]);
    expect(skillsKeptForPrint(container)).toEqual(
      skillsInOrder(allGroupFixtures),
    );
  });
});
