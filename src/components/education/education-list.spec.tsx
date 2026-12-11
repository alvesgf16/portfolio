import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  bootcampFixture,
  educationFixture,
  gpaDetailFixture,
  renderedInstitutions,
  renderEducationList,
} from "@/components/education/education-list.harness";

describe("EducationList", () => {
  it("renders one list item per entry", () => {
    const container = renderEducationList([educationFixture, bootcampFixture]);

    expect(container.querySelectorAll("ul > li")).toHaveLength(2);
  });

  it("renders no items for an empty payload", () => {
    const container = renderEducationList([]);

    expect(container.querySelectorAll("li")).toHaveLength(0);
  });

  it("renders entries in content order", () => {
    const container = renderEducationList([bootcampFixture, educationFixture]);

    expect(renderedInstitutions(container)).toEqual([
      bootcampFixture.institution,
      educationFixture.institution,
    ]);
  });

  it("renders the institution as a heading", () => {
    const container = renderEducationList();

    expect(
      within(container).getByRole("heading", {
        name: educationFixture.institution,
      }),
    ).toBeInTheDocument();
  });

  it("renders the credential", () => {
    const container = renderEducationList();

    expect(
      within(container).getByText(educationFixture.credential),
    ).toBeInTheDocument();
  });

  it("renders the detail line when an entry has one", () => {
    const container = renderEducationList();

    expect(within(container).getByText(gpaDetailFixture)).toBeInTheDocument();
  });

  it("omits the detail line when an entry has none", () => {
    const container = renderEducationList([bootcampFixture]);

    expect(container.querySelectorAll("li p")).toHaveLength(1);
  });

  it("renders no buttons or links", () => {
    const container = renderEducationList();

    expect(within(container).queryByRole("button")).toBeNull();
    expect(within(container).queryByRole("link")).toBeNull();
  });
});
