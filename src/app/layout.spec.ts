import { describe, expect, it, vi } from "vitest";

import { resume } from "@/content/resume/resume";

import { metadata } from "@/app/layout";

vi.mock("next/font/local", () => ({
  default: () => ({ variable: "--font-mock" }),
}));

describe("root layout metadata", () => {
  it("builds document title and description from intro", () => {
    expect(metadata.title).toBe(`${resume.intro.name} · ${resume.intro.title}`);
    expect(metadata.description).toBe(
      `${resume.intro.title} based in ${resume.intro.location}.`,
    );
  });
});
