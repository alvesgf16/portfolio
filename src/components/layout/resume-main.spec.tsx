import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ResumeMain } from "@/components/layout/resume-main";

describe("ResumeMain", () => {
  it("renders section children when provided", () => {
    render(
      <ResumeMain
        sections={[{ id: "summary", title: "Summary", navLabel: "Summary" }]}
        sectionContent={{ summary: <p>Summary body</p> }}
      />,
    );

    expect(screen.getByText("Summary body")).toBeInTheDocument();
    expect(
      screen.queryByText("Section foundation placeholder."),
    ).not.toBeInTheDocument();
  });

  it("shows the empty-state placeholder without children", () => {
    render(
      <ResumeMain
        sections={[{ id: "skills", title: "Skills", navLabel: "Skills" }]}
        sectionContent={{ skills: undefined }}
      />,
    );

    expect(
      screen.getByText("Section foundation placeholder."),
    ).toBeInTheDocument();
  });
});
