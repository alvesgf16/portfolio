import { fireEvent, render, within } from "@testing-library/react";

import { SkillFilterProvider } from "@/components/shared/skill-filter/skill-filter-provider";
import { useSkillFilter } from "@/components/shared/skill-filter/use-skill-filter";

const entriesBySectionId = {
  experience: [{ technologies: ["TypeScript", "React"] }],
  project: [{ technologies: ["TypeScript"] }],
};

export function renderSkillFilterProvider() {
  const { container } = render(
    <SkillFilterProvider entriesBySectionId={entriesBySectionId}>
      <DoubleToggleButton />
      <SelectedSkillsProbe />
      <AnnouncementProbe />
    </SkillFilterProvider>,
  );
  const page = within(container);

  return {
    clickSelectBoth: () => {
      fireEvent.click(page.getByRole("button", { name: "Select both" }));
    },
    selectedSkillsText: () =>
      page.getByLabelText("Selected skills").textContent,
    status: () => page.getByRole("status"),
  };
}

function DoubleToggleButton() {
  const { toggleSkill } = useSkillFilter();
  const selectBoth = () => {
    toggleSkill("TypeScript");
    toggleSkill("React");
  };

  return (
    <button type="button" onClick={selectBoth}>
      Select both
    </button>
  );
}

function SelectedSkillsProbe() {
  const { selectedSkills } = useSkillFilter();
  const selectedSkillList = [...selectedSkills].join(", ");

  return (
    <p aria-label="Selected skills">
      {selectedSkillList === "" ? "none" : selectedSkillList}
    </p>
  );
}

function AnnouncementProbe() {
  const { announcement } = useSkillFilter();

  return <p role="status">{announcement}</p>;
}
