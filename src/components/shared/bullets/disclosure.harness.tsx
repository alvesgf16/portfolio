import { isInaccessible } from "@testing-library/dom";
import { fireEvent, render, within } from "@testing-library/react";

import { Disclosure } from "@/components/shared/bullets/disclosure";

export const disclosureSubjectFixture = "Software Developer, Acme Corp";

export function renderDisclosure(panelText = "Expanded details") {
  const { container } = render(
    <Disclosure subject={disclosureSubjectFixture}>
      <p>{panelText}</p>
    </Disclosure>,
  );

  return container;
}

export function disclosureToggle(
  container: HTMLElement,
  name?: string | RegExp,
) {
  return name === undefined
    ? within(container).getByRole("button")
    : within(container).getByRole("button", { name });
}

export function toggleDisclosure(container: HTMLElement) {
  fireEvent.click(disclosureToggle(container));
}

export function expandedPanel(container: HTMLElement) {
  return within(container).queryByText("Expanded details");
}

export function isPanelInaccessible(container: HTMLElement) {
  const panel = expandedPanel(container);

  return panel === null || isInaccessible(panel);
}

export function panelShell(container: HTMLElement) {
  return container.querySelector("[aria-hidden]");
}
