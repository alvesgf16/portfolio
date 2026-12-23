import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

function OrphanConsumer() {
  useSkillFilter();

  return null;
}

describe("useSkillFilter", () => {
  it("throws when rendered outside SkillFilterProvider", () => {
    expect(() => render(<OrphanConsumer />)).toThrow(
      "useSkillFilter must be used inside SkillFilterProvider",
    );
  });
});
