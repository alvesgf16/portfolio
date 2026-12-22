import { describe, expect, it } from "vitest";

import {
  carouselTrackOffset,
  slidePresence,
} from "@/components/skills/carousel-slide";

describe("carouselTrackOffset", () => {
  it("stays at the origin when there is only one group", () => {
    expect(carouselTrackOffset(0, 1)).toBe("translateX(0)");
  });

  it("shifts by whole slides so the next group can peek", () => {
    expect(carouselTrackOffset(1, 5)).toBe(
      "translateX(calc(-1 * (100% - 2.75rem)))",
    );
  });

  it("shifts the last slide by whole slides so the selected group stays aligned", () => {
    expect(carouselTrackOffset(4, 5)).toBe(
      "translateX(calc(-4 * (100% - 2.75rem)))",
    );
  });
});

describe("slidePresence", () => {
  it("marks the selected slide", () => {
    expect(slidePresence(2, 2)).toBe("selected");
  });

  it("marks adjacent slides as peek", () => {
    expect(slidePresence(1, 2)).toBe("peek");
    expect(slidePresence(3, 2)).toBe("peek");
  });

  it("conceals slides that are farther than adjacent", () => {
    expect(slidePresence(0, 2)).toBe("concealed");
  });
});
