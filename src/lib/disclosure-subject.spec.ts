import { describe, expect, it } from "vitest";

import {
  experienceDisclosureSubject,
  projectDisclosureSubject,
} from "@/lib/disclosure-subject";

describe("disclosure subjects", () => {
  it("names an experience disclosure with role, company, and dates", () => {
    expect(
      experienceDisclosureSubject({
        role: "Software Developer",
        company: "Acme Corp",
        start: "2024-01",
        end: "2024-12",
      }),
    ).toBe("Software Developer, Acme Corp, Jan 2024 – Dec 2024");
  });

  it("names an ongoing experience disclosure through Present", () => {
    expect(
      experienceDisclosureSubject({
        role: "Software Developer",
        company: "Acme Corp",
        start: "2025-06",
        end: null,
      }),
    ).toBe("Software Developer, Acme Corp, Jun 2025 – Present");
  });

  it("names a project disclosure with the project name and dates", () => {
    expect(
      projectDisclosureSubject({
        name: "Globex Partner Portal",
        start: "2024-01",
        end: "2024-12",
      }),
    ).toBe("Globex Partner Portal, Jan 2024 – Dec 2024");
  });
});
