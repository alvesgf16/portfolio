import type { SkillLogo } from "@/lib/skill-logo";

type SkillLogoIconProps = {
  logo: SkillLogo;
};

export function SkillLogoIcon({ logo }: SkillLogoIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className="size-3.5 shrink-0 fill-current"
    >
      <path d={logo.svgPath} />
    </svg>
  );
}
