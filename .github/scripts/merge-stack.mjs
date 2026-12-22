import { localGh } from "./local-gh.mjs";
import { localPause } from "./local-pause.mjs";
import { runMergeStack } from "./merge-ready-stacks.mjs";

process.exitCode = runMergeStack({
  variables: process.env,
  gh: localGh,
  pause: localPause,
  output: console,
});
