import { describe, expect, it } from "vitest";

import {
  firstGroup,
  selectedGroupFrom,
} from "@/components/skills/selected-skill-group";
import {
  languagesFixture,
  practicesFixture,
  twoGroupFixtures,
} from "@/components/skills/skill-groups-carousel.harness";

describe("firstGroup", () => {
  it("returns the first group in content order", () => {
    expect(firstGroup(twoGroupFixtures)).toEqual(languagesFixture);
  });

  it("throws when the payload has no groups", () => {
    expect(() => firstGroup([])).toThrow(
      "Skill groups carousel requires at least one group",
    );
  });
});

describe("selectedGroupFrom", () => {
  it("returns the group that matches the selected id", () => {
    expect(selectedGroupFrom(twoGroupFixtures, practicesFixture.id)).toEqual(
      practicesFixture,
    );
  });

  it("throws when the selected id is not in the payload", () => {
    expect(() =>
      selectedGroupFrom([practicesFixture], languagesFixture.id),
    ).toThrow("Unknown skill group id: languages");
  });
});
