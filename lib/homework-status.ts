const ISTANBUL_TIME_ZONE = "Europe/Istanbul";

const istanbulDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: ISTANBUL_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Calendar date (YYYY-MM-DD) in Europe/Istanbul time. Date-only strings are
 * already calendar dates and pass through unchanged.
 */
export function toIstanbulDateOnly(value: Date | string): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return null;
    return istanbulDateFormatter.format(parsed);
  }
  if (Number.isNaN(value.getTime())) return null;
  return istanbulDateFormatter.format(value);
}

/**
 * A homework is "geçmiş" when its due date is strictly before today in
 * Europe/Istanbul time. Today itself and undated homework are not past.
 */
export function isPast(
  dueDate: Date | string | null | undefined,
  now: Date | string = new Date(),
): boolean {
  if (dueDate === null || dueDate === undefined) return false;
  const due = toIstanbulDateOnly(dueDate);
  const today = toIstanbulDateOnly(now);
  if (!due || !today) return false;
  return due < today;
}
