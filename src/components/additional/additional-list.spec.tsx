import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  chipLabels,
  expectedProse,
  hasInteractiveControls,
  languagesFixture,
  languagesWithOrganizationFixture,
  libraryVolunteerFixture,
  renderAdditionalList,
  renderedProse,
  rowLabels,
  volunteerFixture,
  volunteerWithLanguagesFixture,
} from "@/components/additional/additional-list.harness";

describe("AdditionalList", () => {
  it("renders one row per volunteer entry", () => {
    const container = renderAdditionalList([
      volunteerFixture,
      libraryVolunteerFixture,
    ]);

    expect(container.querySelectorAll("ul > li")).toHaveLength(2);
  });

  it("renders nothing for an empty payload", () => {
    const container = renderAdditionalList([]);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders volunteer entries in content order", () => {
    const container = renderAdditionalList([
      libraryVolunteerFixture,
      volunteerFixture,
    ]);

    expect(renderedProse(container)).toEqual([
      expectedProse(libraryVolunteerFixture),
      expectedProse(volunteerFixture),
    ]);
  });

  it("renders the entry label as a heading", () => {
    const container = renderAdditionalList();

    expect(
      within(container).getByRole("heading", { name: volunteerFixture.label }),
    ).toBeInTheDocument();
  });

  it("renders the title, organization, and summary as one prose line", () => {
    const container = renderAdditionalList();

    expect(renderedProse(container)).toEqual([expectedProse(volunteerFixture)]);
  });

  it("renders an open-ended role as running to the present", () => {
    const container = renderAdditionalList();
    const dateRange = container.querySelector("li p.text-muted");

    expect(dateRange?.textContent).toBe("May 2024 – Present");
  });

  it("renders no buttons or links", () => {
    const container = renderAdditionalList([
      volunteerFixture,
      languagesFixture,
    ]);

    expect(hasInteractiveControls(container)).toBe(false);
  });

  it("renders a quiet chip for each spoken language name", () => {
    const container = renderAdditionalList([languagesFixture]);

    expect(chipLabels(container)).toEqual(["English", "Português", "Français"]);
  });

  it("renders volunteer and languages rows together in content order", () => {
    const container = renderAdditionalList([
      volunteerFixture,
      languagesFixture,
    ]);

    expect(rowLabels(container)).toEqual([
      volunteerFixture.label,
      languagesFixture.label,
    ]);
    expect(renderedProse(container)).toEqual([expectedProse(volunteerFixture)]);
    expect(chipLabels(container)).toEqual(["English", "Português", "Français"]);
  });

  it("keeps a volunteer with a languages field on the volunteer row", () => {
    const container = renderAdditionalList([volunteerWithLanguagesFixture()]);

    expect(rowLabels(container)).toEqual([volunteerFixture.label]);
    expect(renderedProse(container)).toEqual([expectedProse(volunteerFixture)]);
    expect(chipLabels(container)).toEqual([]);
  });

  it("keeps a languages entry with an organization field on the languages row", () => {
    const container = renderAdditionalList([
      languagesWithOrganizationFixture(),
    ]);

    expect(rowLabels(container)).toEqual([languagesFixture.label]);
    expect(renderedProse(container)).toEqual([]);
    expect(chipLabels(container)).toEqual(["English", "Português", "Français"]);
  });
});
