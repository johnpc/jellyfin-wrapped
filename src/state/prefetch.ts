// @stateMachine('Prefetch progress')
// The loading screen runs every page's query up front. Its state is derived from
// the query statuses: loading(done/total, current step) → finished(failed count).
// A failed step counts as done; its own page explains the failure.

export type PrefetchStepStatus = "pending" | "success" | "error";

export type PrefetchStep = { message: string; status: PrefetchStepStatus };

export type PrefetchProgress =
  | {
      phase: "loading";
      done: number;
      total: number;
      percent: number;
      message: string;
    }
  | { phase: "finished"; total: number; failed: number };

export function prefetchProgress(
  steps: readonly PrefetchStep[]
): PrefetchProgress {
  const total = steps.length;
  const current = steps.find((step) => step.status === "pending");
  if (!current) {
    return {
      phase: "finished",
      total,
      failed: steps.filter((step) => step.status === "error").length,
    };
  }
  const done = steps.filter((step) => step.status !== "pending").length;
  return {
    phase: "loading",
    done,
    total,
    percent: total === 0 ? 100 : Math.round((done / total) * 100),
    message: current.message,
  };
}
