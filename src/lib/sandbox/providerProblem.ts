/**
 * Latest provider warning or error. Providers often catch their own failures
 * and return nothing, so this is the only reason the user can be shown.
 */
let problem = '';

export const setProviderProblem = (message: unknown): void => {
  problem = String(message).slice(0, 160);
};

/** Returns the latest problem and clears it. */
export const takeProviderProblem = (): string => {
  const latest = problem;
  problem = '';
  return latest;
};
