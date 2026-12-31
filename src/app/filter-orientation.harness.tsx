import { fireEvent, within } from "@testing-library/react";

import { renderHome } from "@/app/page.harness";

export function renderFilterHome() {
  const page = within(renderHome());
  const skillToggle = (name: string) => page.getByRole("button", { name });
  const status = () => page.getByRole("status");
  const click = (name: string) => {
    fireEvent.click(skillToggle(name));
  };
  const focusAndClick = (name: string) => {
    const control = skillToggle(name);

    control.focus();
    fireEvent.click(control);
  };

  return { click, focusAndClick, page, skillToggle, status };
}
