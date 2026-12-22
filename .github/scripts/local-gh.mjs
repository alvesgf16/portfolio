import { execFileSync } from "node:child_process";

// A stalled call would hold the merge job, and every later run queued
// behind it, until the job times out.
const commandTimeoutMilliseconds = 120_000;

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
      timeout: commandTimeoutMilliseconds,
    });
  } catch (error) {
    throw new Error(`gh ${command}: ${error.stderr || error.message}`, {
      cause: error,
    });
  }
}
