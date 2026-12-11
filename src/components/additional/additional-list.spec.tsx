import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  expectedProse,
  languagesFixture,
  libraryVolunteerFixture,
  renderAdditionalList,
  renderedProse,
  volunteerFixture,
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

    expect(container.querySelector("ul")).toBeNull();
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

    expect(within(container).getByText(/Present/)).toBeInTheDocument();
  });

  it("renders nothing when the payload has no volunteer entries", () => {
    const container = renderAdditionalList([languagesFixture]);

    expect(container.querySelector("ul")).toBeNull();
  });

  it("renders volunteer rows from a mixed volunteer and languages payload", () => {
    const container = renderAdditionalList([
      languagesFixture,
      libraryVolunteerFixture,
      volunteerFixture,
    ]);

    expect(container.querySelectorAll("ul > li")).toHaveLength(2);
    expect(renderedProse(container)).toEqual([
      expectedProse(libraryVolunteerFixture),
      expectedProse(volunteerFixture),
    ]);
  });

  it("renders no buttons or links", () => {
    const container = renderAdditionalList();

    expect(within(container).queryByRole("button")).toBeNull();
    expect(within(container).queryByRole("link")).toBeNull();
  });
});
