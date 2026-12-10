export function dateOnlyToDate(value: string) {
  if (!value) return null;
  // A date-only value must stay on the same calendar date when Postgres stores
  // it in a @db.Date column. Using a local offset here shifted it one day back.
  return new Date(`${value}T00:00:00Z`);
}

export function todayDateOnly(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(now);
}

export function formatDateOnly(value: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function formatLongDateOnly(value: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function monthOfDateOnly(value: string) {
  const [year, month] = value.split("-").map(Number);
  return { year, month: month - 1 };
}

export function monthLabel(year: number, month: number) {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month, 1)));
}

export function shiftMonth(year: number, month: number, delta: number) {
  const shifted = new Date(Date.UTC(year, month + delta, 1));
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() };
}

/** Monday-first 6-week grid of date-only strings for a month. */
export function buildMonthGrid(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const start = Date.UTC(year, month, 1 - offset);
  return Array.from({ length: 42 }, (_, index) =>
    new Date(start + index * 86_400_000).toISOString().slice(0, 10),
  );
}

export function weekdayOfDateOnly(value: string) {
  return ((new Date(`${value}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
}

export function formatHomeworkDate(value: Date | string) {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export type HomeworkDateStatus = "overdue" | "today" | "upcoming";

export function getHomeworkDateStatus(value: Date | string | null, isPast = false, now = new Date()): HomeworkDateStatus | null {
  if (isPast) return "overdue";
  if (!value) return null;
  const dueDate = typeof value === "string" ? value : new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(value);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(now);
  if (dueDate < today) return "overdue";
  if (dueDate === today) return "today";
  return "upcoming";
}
