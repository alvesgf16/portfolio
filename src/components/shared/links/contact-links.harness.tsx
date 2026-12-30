import { render, screen, within } from "@testing-library/react";
import { expect } from "vitest";

import { ContactLinks } from "@/components/shared/links/contact-links";

import type { ContactDetails } from "@/types/domain/contact-details";

export const contactFixture: ContactDetails = {
  email: "ada@example.com",
  linkedin: "https://www.linkedin.com/in/ada/",
  github: "https://github.com/ada",
  phone: "(555) 010-0100",
};

export function expectContactLinks(contact: ContactDetails) {
  expect(screen.getByRole("link", { name: contact.email })).toHaveAttribute(
    "href",
    `mailto:${contact.email}`,
  );
  expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
    "href",
    contact.linkedin,
  );
  expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href",
    contact.github,
  );
}

export function renderContactLinks(contact: ContactDetails) {
  const { container } = render(<ContactLinks contact={contact} />);

  return container;
}

export function printOnlyPhone(container: HTMLElement, phone: string) {
  return within(container).getByText(phone);
}
