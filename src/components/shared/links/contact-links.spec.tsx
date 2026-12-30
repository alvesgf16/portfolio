import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  contactFixture,
  expectContactLinks,
  printOnlyPhone,
  renderContactLinks,
} from "@/components/shared/links/contact-links.harness";

describe("ContactLinks", () => {
  it("renders email, LinkedIn, and GitHub from contact props", () => {
    const container = renderContactLinks(contactFixture);

    expectContactLinks(contactFixture);
    expect(
      within(container).getByRole("link", { name: contactFixture.email }),
    ).toBeVisible();
  });

  it("keeps the phone number print-only and hidden on screen", () => {
    const container = renderContactLinks(contactFixture);
    const phone = printOnlyPhone(container, contactFixture.phone);

    expect(phone).toHaveClass("print-only");
    expect(phone).not.toBeVisible();
  });
});
