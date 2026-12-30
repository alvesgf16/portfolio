import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  emptySectionPlaceholder,
  headingAccessoryFixture,
  headingRowOf,
  renderResumeMain,
  skillsSectionFixture,
  summaryBodyFixture,
  summarySectionFixture,
} from "@/components/layout/resume-main.harness";

describe("ResumeMain", () => {
  it("renders section children when provided", () => {
    renderResumeMain([summarySectionFixture], {
      summary: <p>{summaryBodyFixture}</p>,
    });

    expect(screen.getByText(summaryBodyFixture)).toBeInTheDocument();
    expect(screen.queryByText(emptySectionPlaceholder)).not.toBeInTheDocument();
  });

  it("shows the empty-state placeholder without children", () => {
    renderResumeMain([skillsSectionFixture], {
      skills: undefined,
    });

    expect(screen.getByText(emptySectionPlaceholder)).toBeInTheDocument();
  });

  it("labels each section with its heading", () => {
    const { container } = renderResumeMain(
      [summarySectionFixture, skillsSectionFixture],
      { summary: undefined, skills: undefined },
    );

    expect(
      container.querySelector(`section#${summarySectionFixture.id}`),
    ).toHaveAccessibleName(summarySectionFixture.title);
    expect(
      container.querySelector(`section#${skillsSectionFixture.id}`),
    ).toHaveAccessibleName(skillsSectionFixture.title);
  });

  it("renders a heading accessory beside its section title", () => {
    const { container } = renderResumeMain(
      [summarySectionFixture, skillsSectionFixture],
      { summary: undefined, skills: undefined },
      { skills: <span>{headingAccessoryFixture}</span> },
    );

    expect(
      headingRowOf(container, skillsSectionFixture.title),
    ).toHaveTextContent(headingAccessoryFixture);
    expect(
      headingRowOf(container, summarySectionFixture.title),
    ).not.toHaveTextContent(headingAccessoryFixture);
  });
});
