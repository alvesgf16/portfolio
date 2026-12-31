import { describe, expect, it } from "vitest";

import { renderFilterHome } from "@/app/filter-orientation.harness";

describe("skill filter announcements and focus", () => {
  it("keeps a polite live region empty until the selection changes", () => {
    const liveRegion = renderFilterHome().status();

    expect(liveRegion).toHaveAttribute("aria-live", "polite");
    expect(liveRegion).toBeEmptyDOMElement();
  });

  it("announces how many experience entries and projects match", () => {
    const home = renderFilterHome();

    home.click("JavaScript");

    expect(home.status()).toHaveTextContent(
      /^Selected JavaScript\. 1 experience entry and 0 projects match\.$/,
    );
  });

  it("announces again when the match counts stay the same", () => {
    const home = renderFilterHome();

    home.click("TypeScript");
    home.click("React");

    expect(home.status()).toHaveTextContent(
      /^Selected TypeScript, React\. 1 experience entry and 1 project match\.$/,
    );
  });

  it("announces that the filters were cleared", () => {
    const home = renderFilterHome();

    home.click("Supabase");
    home.click("Clear filters");

    expect(home.status()).toHaveTextContent(/^Filters cleared\.$/);
  });

  it("keeps focus on the badge the visitor toggled", () => {
    const home = renderFilterHome();

    home.focusAndClick("JavaScript");

    expect(home.skillToggle("JavaScript")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(home.skillToggle("JavaScript")).toHaveFocus();
  });

  it("moves focus to the first skill badge when Clear filters disappears", () => {
    const home = renderFilterHome();

    home.click("JavaScript");
    home.focusAndClick("Clear filters");

    expect(home.skillToggle("JavaScript")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(home.skillToggle("TypeScript")).toHaveFocus();
  });
});
