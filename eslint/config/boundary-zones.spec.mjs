import path from "node:path";

import { describe, expect, it } from "vitest";

import { pathBoundaryZonesFrom } from "./boundary-zones.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const zones = pathBoundaryZonesFrom(repoRoot);

function zoneFor(target) {
  return zones.find((zone) => zone.target === target);
}

describe("pathBoundaryZones: layers", () => {
  it("keeps content from importing components and app", () => {
    expect(zoneFor("./src/content").from).toEqual([
      "./src/components",
      "./src/app",
    ]);
  });

  it("keeps domain types from importing UI contracts", () => {
    expect(zoneFor("./src/types/domain").from).toEqual(["./src/types/ui"]);
  });
});

describe("pathBoundaryZones: peer features", () => {
  it("does not restrict a feature folder from importing itself or shared", () => {
    expect(zoneFor("./src/components/hero").from).not.toContain(
      "./src/components/hero",
    );
    expect(zoneFor("./src/components/hero").from).not.toContain(
      "./src/components/shared",
    );
  });

  it("restricts a feature folder from importing its peer features", () => {
    expect(zoneFor("./src/components/hero").from).toContain(
      "./src/components/experience",
    );
  });

  it("restricts shared from importing any feature folder", () => {
    expect(zoneFor("./src/components/shared").from).toContain(
      "./src/components/hero",
    );
  });
});
