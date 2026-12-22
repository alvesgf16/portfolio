import { execFileSync } from "node:child_process";

// Runs a GitHub CLI command and returns its output. The command is split on
// spaces, so a value that can contain spaces must be passed as a field, which
// gh receives as `-f name=value`.
export function localGh(command, fields = {}) {
  const toFieldArgs = ([name, value]) => ["-f", `${name}=${value}`];
  const args = [
    ...command.split(" "),
    ...Object.entries(fields).flatMap(toFieldArgs),
  ];

  try {
    return execFileSync("gh", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    throw new Error(`gh ${command}: ${error.stderr ?? error}`, {
      cause: error,
    });
  }
}
