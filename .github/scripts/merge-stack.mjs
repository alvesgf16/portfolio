import { localGh } from "./local-gh.mjs";
import { runMergeStack } from "./merge-ready-stacks.mjs";

process.exitCode = runMergeStack({
  variables: process.env,
  gh: localGh,
  output: console,
});
