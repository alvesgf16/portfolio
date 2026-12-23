import { describe, expect, it } from "vitest";

import { renderExternalLink } from "@/components/shared/links/external-link.harness";

describe("ExternalLink", () => {
  it("links to the given href", () => {
    expect(renderExternalLink()).toHaveAttribute("href", "https://example.com");
  });

  it("opens in a new tab without leaking the opener", () => {
    const link = renderExternalLink();

    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("applies the given class name", () => {
    expect(renderExternalLink("underline")).toHaveClass("underline");
  });
});
