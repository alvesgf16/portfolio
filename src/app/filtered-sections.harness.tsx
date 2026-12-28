import { fireEvent, within } from "@testing-library/react";

import { renderHome } from "@/app/page.harness";

export function renderFilteredHome() {
  const container = renderHome();
  const page = within(container);
  const click = (name: string) => {
    fireEvent.click(page.getByRole("button", { name }));
  };
  const toId = (section: HTMLElement) => section.id;
  const toHref = (link: HTMLElement) => link.getAttribute("href") ?? "";
  const layout = () => [
    ...[...container.querySelectorAll<HTMLElement>("section")].map(toId),
    ...within(page.getByRole("navigation", { name: "Page" }))
      .getAllByRole("link")
      .map(toHref),
  ];

  return { click, layout };
}

export function expectedLayout(sections: string): string[] {
  const ids = sections.split(" ");
  const toHref = (id: string) => `#${id}`;

  return [...ids, ...ids.map(toHref), "#contact"];
}
