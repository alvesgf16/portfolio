import { fireEvent, render, within } from "@testing-library/react";

import { PrintButton } from "@/components/hero/print-button";

const PRINT_BUTTON_NAME = "Download / Print";

export function renderPrintButton() {
  const { container } = render(<PrintButton />);

  return container;
}

export function printButton(container: HTMLElement) {
  return within(container).getByRole("button", { name: PRINT_BUTTON_NAME });
}

export function clickPrintButton(container: HTMLElement) {
  fireEvent.click(printButton(container));
}
