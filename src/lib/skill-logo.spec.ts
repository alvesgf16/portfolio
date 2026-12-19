import { siTypescript } from "simple-icons";
import { describe, expect, it } from "vitest";

import { skillLogoFor } from "@/lib/skill-logo";

describe("skillLogoFor", () => {
  it("returns the brand path and hex colour for a known skill", () => {
    expect(skillLogoFor("TypeScript")).toEqual({
      svgPath: siTypescript.path,
      brandColor: `#${siTypescript.hex}`,
    });
  });

  it("reuses the React logo for React Native", () => {
    const reactLogo = skillLogoFor("React");

    expect(reactLogo).toBeDefined();
    expect(skillLogoFor("React Native")).toEqual(reactLogo);
  });

  it("returns undefined for a skill without a brand logo", () => {
    expect(skillLogoFor("Code reviews")).toBeUndefined();
  });
});
