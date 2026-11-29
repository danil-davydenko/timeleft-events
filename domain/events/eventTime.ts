import type { EventTime } from './types';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Reads the API's `date` as a wall-clock time in the Event's City, ignoring the
 * `Z` or offset (ADR 0001). Returns `undefined` for anything that isn't a real date.
 */
export function readEventTime(date: unknown): EventTime | undefined {
  if (typeof date !== 'string') return undefined;
  const match = DATE_PATTERN.exec(date.trim());
  if (!match) return undefined;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day ||
    hour > 23 ||
    minute > 59
  ) {
    return undefined;
  }
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`;
}
