import type { HomeworkSubjectValue } from "@/lib/homework-types";

export const CLASS_NAME = "11-C";
export const SCHEDULE_UPDATED = "23 Kasım 2026";

export const WEEKDAY_NAMES = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
] as const;

export const WEEKDAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum"] as const;

export type ScheduleDay = 1 | 2 | 3 | 4 | 5;

export type ScheduleSlot = {
  day: ScheduleDay;
  periods: readonly number[];
};

/**
 * 11-C weekly timetable from the school's 23 November 2026 program.
 * Only lessons that exist in the homework subject list are mapped; the
 * remaining timetable rows (English, guidance, electives, etc.) have no
 * homework subject in this app yet.
 */
export const CLASS_SCHEDULE: Record<HomeworkSubjectValue, readonly ScheduleSlot[]> = {
  EDEBIYAT: [
    { day: 3, periods: [1, 2] },
    { day: 4, periods: [7, 8] },
    { day: 5, periods: [6] },
  ],
  MATEMATIK: [
    { day: 1, periods: [5, 6] },
    { day: 3, periods: [3, 4] },
    { day: 4, periods: [1, 2] },
  ],
  FIZIK: [
    { day: 2, periods: [3, 4] },
    { day: 5, periods: [3, 4] },
  ],
  KIMYA: [
    { day: 3, periods: [5, 6] },
    { day: 4, periods: [5, 6] },
  ],
  BIYOLOJI: [
    { day: 2, periods: [1, 2] },
    { day: 4, periods: [3, 4] },
  ],
  FELSEFE: [{ day: 5, periods: [1, 2] }],
  TARIH: [{ day: 2, periods: [5, 6] }],
  COGRAFYA: [],
  DIN_KULTURU: [{ day: 1, periods: [1, 2, 3] }],
};

export function getSubjectSchedule(subject: HomeworkSubjectValue): readonly ScheduleSlot[] {
  return CLASS_SCHEDULE[subject] ?? [];
}

export function formatPeriods(periods: readonly number[]) {
  if (!periods.length) return "";
  if (periods.length === 1) return `${periods[0]}. ders`;
  return `${periods[0]}-${periods[periods.length - 1]}. ders`;
}

export function formatScheduleSlot(slot: ScheduleSlot) {
  return `${WEEKDAY_NAMES[slot.day - 1]} · ${formatPeriods(slot.periods)}`;
}
