import { BulletList } from "@/components/shared/bullets/bullet-list";
import { Disclosure } from "@/components/shared/bullets/disclosure";

import type { ExperienceBullet } from "@/types/domain/experience-bullet";

type ExpandedBulletsProps = {
  bullets: readonly ExperienceBullet[];
  subject: string;
};

export function ExpandedBullets({ bullets, subject }: ExpandedBulletsProps) {
  return (
    bullets.length > 0 && (
      <Disclosure subject={subject}>
        <BulletList bullets={bullets} />
      </Disclosure>
    )
  );
}
