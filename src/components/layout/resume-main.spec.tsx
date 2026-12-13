import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  emptySectionPlaceholder,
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
});
