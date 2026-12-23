import type { CSSProperties, ReactNode } from "react";

import { type SkillLogo, skillLogoFor } from "@/lib/skill-logo";

type SkillBadgeProps = {
  skill: string;
  toneClassName: string;
  selected: boolean;
  onToggle: (skill: string) => void;
};

type BadgeToggleProps = {
  toneClassName: string;
  selected: boolean;
  onToggle: () => void;
  children: ReactNode;
};

type SkillLogoIconProps = {
  logo: SkillLogo;
};

export function SkillBadge({
  skill,
  toneClassName,
  selected,
  onToggle,
}: SkillBadgeProps) {
  const logo = skillLogoFor(skill);
  const toggleThisSkill = () => {
    onToggle(skill);
  };

  return (
    <BadgeToggle
      toneClassName={toneClassName}
      selected={selected}
      onToggle={toggleThisSkill}
    >
      {logo && <SkillLogoIcon logo={logo} />}
      {skill}
    </BadgeToggle>
  );
}

function BadgeToggle({
  toneClassName,
  selected,
  onToggle,
  children,
}: BadgeToggleProps) {
  return (
    <li className="list-none">
      <button
        type="button"
        aria-pressed={selected}
        onClick={onToggle}
        className={`${toneClassName} text-small group aria-pressed:ring-foreground inline-flex cursor-pointer items-center gap-1.5 px-2 py-0.5 aria-pressed:font-semibold aria-pressed:ring-2 aria-pressed:ring-inset`}
      >
        {children}
      </button>
    </li>
  );
}

function SkillLogoIcon({ logo }: SkillLogoIconProps) {
  const brandColorStyle = { "--brand-color": logo.brandColor } as CSSProperties;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      style={brandColorStyle}
      className="size-3.5 shrink-0 fill-current transition-colors group-hover:text-(--brand-color) motion-reduce:transition-none"
    >
      <path d={logo.svgPath} />
    </svg>
  );
}
