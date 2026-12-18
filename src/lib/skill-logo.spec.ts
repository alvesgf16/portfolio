import { describe, expect, it } from "vitest";

import { skillLogoFor } from "@/lib/skill-logo";

describe("skillLogoFor", () => {
  it("returns the brand path and hex colour for a known skill", () => {
    expect(skillLogoFor("TypeScript")).toEqual({
      svgPath: expect.stringMatching(/^M/),
      brandColor: "#3178C6",
    });
  });

  it("reuses the React logo for React Native", () => {
    expect(skillLogoFor("React Native")).toEqual(skillLogoFor("React"));
  });

  it("returns undefined for a skill without a brand logo", () => {
    expect(skillLogoFor("Code reviews")).toBeUndefined();
  });
});
