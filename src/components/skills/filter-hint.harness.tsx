import { fireEvent, render, within } from "@testing-library/react";

import { FilterHint } from "@/components/skills/filter-hint";

const HINT_TRIGGER_LABEL = "About skill filters";

export const FILTER_HINT = "Select skills to filter experience and projects.";

export function renderFilterHint() {
  const { container } = render(<FilterHint />);

  return container;
}

export function hintTriggerIn(container: HTMLElement) {
  return within(container).getByRole("button", { name: HINT_TRIGGER_LABEL });
}

export function hintTooltipIn(container: HTMLElement) {
  return within(container).getByRole("tooltip", { hidden: true });
}

export function hoverHint(container: HTMLElement, pointerType: string) {
  fireEvent.pointerOver(hintTriggerIn(container), { pointerType });
}

export function unhoverHint(container: HTMLElement) {
  fireEvent.pointerOut(hintTriggerIn(container), { pointerType: "mouse" });
}

export function hoverHintTooltip(container: HTMLElement) {
  fireEvent.pointerOver(hintTooltipIn(container), { pointerType: "mouse" });
}

export function unhoverHintTooltip(container: HTMLElement) {
  fireEvent.pointerOut(hintTooltipIn(container), { pointerType: "mouse" });
}

export function pressEscape() {
  fireEvent.keyDown(document, { key: "Escape" });
}
