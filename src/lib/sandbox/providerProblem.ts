/**
 * Recent provider log lines. Providers often catch their own failures and
 * return nothing, so their log is the only reason the user can be shown.
 */
const MAX_LINES = 5;
const lines: Array<{id: number; text: string}> = [];
let lastId = 0;

export const addProviderLog = (message: unknown): void => {
  lines.push({id: ++lastId, text: String(message).slice(0, 120)});
  if (lines.length > MAX_LINES) lines.shift();
};

/** Marks the current end of the log. */
export const markProviderLog = (): number => lastId;

/** The last lines logged after `mark`. */
export const providerLogSince = (mark: number): string =>
  lines
    .filter(line => line.id > mark)
    .map(line => line.text)
    .join('\n');
