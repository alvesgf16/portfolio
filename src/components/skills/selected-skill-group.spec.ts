import { describe, expect, it } from "vitest";

import {
  canMoveToNext,
  canMoveToPrevious,
  firstGroup,
  nextGroup,
  previousGroup,
  selectedGroupFrom,
  selectedGroupIndex,
} from "@/components/skills/selected-skill-group";
import {
  languagesFixture,
  practicesFixture,
} from "@/components/skills/skill-groups-list.harness";

const twoGroupFixtures = [languagesFixture, practicesFixture];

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
    expect(selectedGroupFrom(twoGroupFixtures, practicesFixture.id)).toEqual({
      outcome: "found",
      group: practicesFixture,
    });
  });

  it("returns a missing outcome when the selected id is not in the payload", () => {
    expect(selectedGroupFrom([practicesFixture], languagesFixture.id)).toEqual({
      outcome: "missing",
      selectedGroupId: languagesFixture.id,
    });
  });
});

describe("selectedGroupIndex", () => {
  it("returns the index of the selected group", () => {
    expect(selectedGroupIndex(twoGroupFixtures, practicesFixture.id)).toBe(1);
  });

  it("returns the first index when the selected id is missing", () => {
    expect(selectedGroupIndex([practicesFixture], languagesFixture.id)).toBe(0);
  });
});

describe("canMoveToPrevious", () => {
  it("is false on the first group", () => {
    expect(canMoveToPrevious(twoGroupFixtures, languagesFixture.id)).toBe(
      false,
    );
  });

  it("is true after the first group", () => {
    expect(canMoveToPrevious(twoGroupFixtures, practicesFixture.id)).toBe(true);
  });
});

describe("canMoveToNext", () => {
  it("is true before the last group", () => {
    expect(canMoveToNext(twoGroupFixtures, languagesFixture.id)).toBe(true);
  });

  it("is false on the last group", () => {
    expect(canMoveToNext(twoGroupFixtures, practicesFixture.id)).toBe(false);
  });
});

describe("previousGroup", () => {
  it("returns the group before the selected one", () => {
    expect(previousGroup(twoGroupFixtures, practicesFixture.id)).toEqual(
      languagesFixture,
    );
  });

  it("stays on the first group when there is no previous group", () => {
    expect(previousGroup(twoGroupFixtures, languagesFixture.id)).toEqual(
      languagesFixture,
    );
  });
});

describe("nextGroup", () => {
  it("returns the group after the selected one", () => {
    expect(nextGroup(twoGroupFixtures, languagesFixture.id)).toEqual(
      practicesFixture,
    );
  });

  it("stays on the last group when there is no next group", () => {
    expect(nextGroup(twoGroupFixtures, practicesFixture.id)).toEqual(
      practicesFixture,
    );
  });
});
