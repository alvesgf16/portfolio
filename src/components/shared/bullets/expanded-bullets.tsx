import { BulletList } from "@/components/shared/bullets/bullet-list";
import { Disclosure } from "@/components/shared/bullets/disclosure";

import type { ExperienceBullet } from "@/types/domain/experience-bullet";

type ExpandedBulletsProps = {
  bullets: readonly ExperienceBullet[];
};

export function ExpandedBullets({ bullets }: ExpandedBulletsProps) {
  return (
    bullets.length > 0 && (
      <Disclosure>
        <BulletList bullets={bullets} />
      </Disclosure>
    )
  );
}
