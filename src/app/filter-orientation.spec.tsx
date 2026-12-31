import { describe, expect, it } from "vitest";

import { renderFilterHome } from "@/app/filter-orientation.harness";

describe("skill filter announcements and focus", () => {
  it("keeps a polite live region empty until the selection changes", () => {
    const liveRegion = renderFilterHome().page.getByRole("status");

    expect(liveRegion).toHaveAttribute("aria-live", "polite");
    expect(liveRegion).toHaveTextContent("");
  });

  it("announces how many experience entries and projects match", () => {
    const home = renderFilterHome();

    home.click("JavaScript");

    expect(home.page.getByRole("status")).toHaveTextContent(
      "1 experience entry and 0 projects match.",
    );
  });

  it("announces that the filters were cleared", () => {
    const home = renderFilterHome();

    home.click("Supabase");
    home.click("Clear filters");

    expect(home.page.getByRole("status")).toHaveTextContent("Filters cleared.");
  });

  it("keeps focus on the badge the visitor toggled", () => {
    const home = renderFilterHome();

    home.focusAndClick("JavaScript");

    expect(home.skillToggle("JavaScript")).toHaveFocus();
  });

  it("moves focus to the first skill badge when Clear filters disappears", () => {
    const home = renderFilterHome();

    home.click("JavaScript");
    home.focusAndClick("Clear filters");

    expect(home.skillToggle("TypeScript")).toHaveFocus();
  });
});
