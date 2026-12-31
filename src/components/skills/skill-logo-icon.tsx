import type { CSSProperties } from "react";

import type { SkillLogo } from "@/lib/skill-logo";

type SkillLogoIconProps = {
  logo: SkillLogo;
};

export function SkillLogoIcon({ logo }: SkillLogoIconProps) {
  const brandColorStyle = { "--brand-color": logo.brandColor } as CSSProperties;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      style={brandColorStyle}
      className="size-3.5 shrink-0 fill-current transition-colors group-hover:text-(--brand-color) group-focus-visible:text-(--brand-color) motion-reduce:transition-none"
    >
      <path d={logo.svgPath} />
    </svg>
  );
}
