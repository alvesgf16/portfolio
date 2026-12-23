import type { ExperienceBullet } from "@/types/domain/experience-bullet";

type BulletListProps = {
  bullets: readonly ExperienceBullet[];
};

export function BulletList({ bullets }: BulletListProps) {
  const toBulletListItem = (bullet: ExperienceBullet) => (
    <li key={bullet.id}>{bullet.text}</li>
  );

  return (
    <ul className="text-body mt-3 list-disc space-y-1.5 pl-5">
      {bullets.map(toBulletListItem)}
    </ul>
  );
}
