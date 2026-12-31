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

  it("points metadataBase, canonical, and Open Graph URLs at the public site", () => {
    expect(metadata.metadataBase).toEqual(new URL("https://alvesgf.com"));
    expect(metadata.alternates).toEqual({ canonical: "/" });
    expect(metadata.openGraph).toEqual({
      title: `${resume.intro.name} · ${resume.intro.title}`,
      description: `${resume.intro.title} based in ${resume.intro.location}.`,
      type: "website",
      url: "/",
    });
  });
});
