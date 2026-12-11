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

  it("renders no rows for an empty payload", () => {
    const container = renderAdditionalList([]);

    expect(container.querySelectorAll("li")).toHaveLength(0);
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

  it("leaves the languages entry to its own component", () => {
    const container = renderAdditionalList([languagesFixture]);

    expect(container.querySelectorAll("li")).toHaveLength(0);
  });

  it("renders no buttons or links", () => {
    const container = renderAdditionalList();

    expect(within(container).queryByRole("button")).toBeNull();
    expect(within(container).queryByRole("link")).toBeNull();
  });
});
