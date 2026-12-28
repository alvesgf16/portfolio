import { render, within } from "@testing-library/react";

import { ExternalLink } from "@/components/shared/links/external-link";

export function renderExternalLink(className?: string) {
  const { container } = render(
    <ExternalLink href="https://example.com" className={className}>
      Example
    </ExternalLink>,
  );

  return within(container).getByRole("link", { name: "Example" });
}
