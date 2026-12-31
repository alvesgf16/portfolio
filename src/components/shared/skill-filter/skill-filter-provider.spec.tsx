import { describe, expect, it } from "vitest";

import { renderSkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider.harness";

describe("SkillFilterProvider", () => {
  it("keeps every skill when two toggles run before a rerender", () => {
    const filter = renderSkillFilterProvider();

    filter.clickSelectBoth();

    expect(filter.selectedSkillsText()).toBe("TypeScript, React");
    expect(filter.status()).toHaveTextContent(
      /^Selected TypeScript, React\. 1 experience entry and 1 project match\.$/,
    );
  });
});
