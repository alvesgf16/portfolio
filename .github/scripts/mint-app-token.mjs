import { appendFileSync } from "node:fs";

import { runMintAppToken } from "./app-token.mjs";

process.exitCode = await runMintAppToken({
  variables: process.env,
  fetch,
  clock: Date.now,
  output: {
    log: console.log,
    error: console.error,
    appendFile: appendFileSync,
  },
});
