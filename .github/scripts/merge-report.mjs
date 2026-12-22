import { labelOf } from "./stacks.mjs";

export const exitCodes = { success: 0, failure: 1 };

// Logs every outcome and returns the run's exit code.
export function reportOutcomes(output, outcomes) {
  const report = (outcome) => reportOutcome(output, outcome);
  const failures = failuresOf(outcomes);

  outcomes.forEach(report);

  if (failures.length === 0) {
    return exitCodes.success;
  }

  // Only stacks that passed every check are merged, so a failure is
  // unexpected and should fail the run.
  output.error(`Merges failed:\n${failures.join("\n")}`);

  return exitCodes.failure;
}

function reportOutcome(output, outcome) {
  if (outcome.status === "held") {
    output.log(`${labelOf(outcome.bottom)}: ${outcome.holdReason}`);
  }

  if (outcome.status === "merged") {
    const { stack, mergeOutput } = outcome;

    output.log(`${labelOf(stack[0])}: merged ${stack.map(labelOf).join(", ")}`);
    output.log(mergeOutput);
  }
}

function failuresOf(outcomes) {
  const isFailed = (outcome) => outcome.status === "failed";
  const toFailureLine = ({ stack, error }) => `${labelOf(stack[0])}: ${error}`;

  return outcomes.filter(isFailed).map(toFailureLine);
}
