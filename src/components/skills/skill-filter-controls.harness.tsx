import { fireEvent, within } from "@testing-library/react";

import {
  renderWithSkillFilter,
  toggleSkill,
} from "@/components/shared/skill-filter.harness";
import { SkillFilterControls } from "@/components/skills/skill-filter-controls";

export { toggleSkill };

const CLEAR_LABEL = "Clear filters";

const HINT_TRIGGER_LABEL = "About skill filters";

export const FILTER_HINT = "Select skills to filter experience and projects.";

export const SELECTABLE_SKILL = "TypeScript";

export function renderSkillFilterControls() {
  return renderWithSkillFilter(<SkillFilterControls />, [SELECTABLE_SKILL]);
}

export function clickClear(container: HTMLElement) {
  fireEvent.click(within(container).getByRole("button", { name: CLEAR_LABEL }));
}

export function clearButtonIn(container: HTMLElement) {
  return within(container).queryByRole("button", { name: CLEAR_LABEL });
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
