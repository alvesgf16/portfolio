import {
  siClaude,
  siCrowdin,
  siCss,
  siCursor,
  siDocker,
  siExpress,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siJira,
  type SimpleIcon,
  siMui,
  siNextdotjs,
  siNodedotjs,
  siPython,
  siReact,
  siRedux,
  siSupabase,
  siTailwindcss,
  siTypescript,
} from "simple-icons";

export type SkillLogo = {
  svgPath: string;
  brandColor: string;
};

const iconBySkill = new Map<string, SimpleIcon>([
  ["TypeScript", siTypescript],
  ["JavaScript", siJavascript],
  ["Python", siPython],
  ["React Native", siReact],
  ["React", siReact],
  ["Next.js", siNextdotjs],
  ["HTML", siHtml5],
  ["CSS", siCss],
  ["Tailwind", siTailwindcss],
  ["Material UI", siMui],
  ["Redux", siRedux],
  ["Node.js", siNodedotjs],
  ["Express", siExpress],
  ["Supabase", siSupabase],
  ["Git", siGit],
  ["GitHub", siGithub],
  ["Cursor", siCursor],
  ["Claude", siClaude],
  ["Crowdin", siCrowdin],
  ["Docker", siDocker],
  ["Jira", siJira],
]);

export function skillLogoFor(skill: string): SkillLogo | undefined {
  const icon = iconBySkill.get(skill);

  return icon && { svgPath: icon.path, brandColor: `#${icon.hex}` };
}
