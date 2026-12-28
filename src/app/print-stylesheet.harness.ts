import { readFileSync } from "node:fs";
import path from "node:path";

export function printStylesheet(): string {
  return readFileSync(path.join(process.cwd(), "src/app/print.css"), "utf8");
}

export function declares(
  stylesheet: string,
  selector: string,
  declaration: string,
): boolean {
  const normalized = stylesheet.replaceAll(/\s+/g, " ");
  const needle = `${selector.replaceAll(/\s+/g, " ")} {`;
  const start = normalized.indexOf(needle);

  if (start < 0) {
    return false;
  }

  const body = normalized.slice(start, normalized.indexOf("}", start));

  return body.includes(declaration);
}
