import type { ReactNode } from "react";

type SkillGroupsCarouselControlsProps = {
  canMoveToPrevious: boolean;
  canMoveToNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

type ControlsRowProps = {
  children: ReactNode;
};

type ControlButtonProps = {
  label: string;
  disabled: boolean;
  onSelect: () => void;
};

const PREVIOUS_LABEL = "Previous skill group";
const NEXT_LABEL = "Next skill group";

export function SkillGroupsCarouselControls({
  canMoveToPrevious,
  canMoveToNext,
  onPrevious,
  onNext,
}: SkillGroupsCarouselControlsProps) {
  return (
    <ControlsRow>
      <ControlButton
        label={PREVIOUS_LABEL}
        disabled={!canMoveToPrevious}
        onSelect={onPrevious}
      />
      <ControlButton
        label={NEXT_LABEL}
        disabled={!canMoveToNext}
        onSelect={onNext}
      />
    </ControlsRow>
  );
}

function ControlsRow({ children }: ControlsRowProps) {
  return <div className="flex gap-2">{children}</div>;
}

function ControlButton({ label, disabled, onSelect }: ControlButtonProps) {
  return (
    <button
      type="button"
      className="text-small border-border border px-2 py-1 disabled:opacity-50"
      disabled={disabled}
      onClick={onSelect}
    >
      {label}
    </button>
  );
}
