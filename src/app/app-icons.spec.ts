import { describe, expect, it } from "vitest";

import { appIconBytes, icoSizes, pngSize } from "@/app/app-icons.harness";

describe("app icons", () => {
  it("replaces the tab favicon with 16, 32, 48, and 256 pixel frames", () => {
    expect(icoSizes(appIconBytes("favicon.ico"))).toEqual([
      { width: 16, height: 16 },
      { width: 32, height: 32 },
      { width: 48, height: 48 },
      { width: 256, height: 256 },
    ]);
  });

  it("ships a 512 pixel icon for browser tabs and search", () => {
    expect(pngSize(appIconBytes("icon.png"))).toEqual({
      width: 512,
      height: 512,
    });
  });

  it("ships a 180 pixel apple icon for pinned and shortcut contexts", () => {
    expect(pngSize(appIconBytes("apple-icon.png"))).toEqual({
      width: 180,
      height: 180,
    });
  });
});
