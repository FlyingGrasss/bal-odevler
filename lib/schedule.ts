import type { HomeworkSubjectValue } from "@/lib/homework-types";

export const DEFAULT_CLASS_SLUG = "11-c";
export const CLASS_SCHEDULE_UPDATED: Record<string, string> = {
  "11-c": "23 Kasım 2026",
};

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
 * Weekly timetables keyed by class slug. The default class is 11-C; add another
 * entry here when a new class's program is available.
 */
export const CLASS_SCHEDULES: Record<string, Record<HomeworkSubjectValue, readonly ScheduleSlot[]>> = {
  "11-c": {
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
  },
};

export function getSubjectSchedule(subject: HomeworkSubjectValue, classSlug: string): readonly ScheduleSlot[] {
  return CLASS_SCHEDULES[classSlug]?.[subject] ?? [];
}

export function hasClassSchedule(classSlug: string) {
  return Boolean(CLASS_SCHEDULES[classSlug]);
}

export function formatPeriods(periods: readonly number[]) {
  if (!periods.length) return "";
  if (periods.length === 1) return `${periods[0]}. ders`;
  return `${periods[0]}-${periods[periods.length - 1]}. ders`;
}

export function formatScheduleSlot(slot: ScheduleSlot) {
  return `${WEEKDAY_NAMES[slot.day - 1]} · ${formatPeriods(slot.periods)}`;
}
