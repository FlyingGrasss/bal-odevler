import { describe, expect, it } from "vitest";
import { CLASS_SCHEDULE_UPDATED, getSubjectSchedule } from "@/lib/schedule";

describe("11/C homework date suggestions", () => {
  it("uses the 14 December timetable for homework subjects", () => {
    expect(CLASS_SCHEDULE_UPDATED["11-c"]).toBe("14 Aralık 2026");
    expect(getSubjectSchedule("EDEBIYAT", "11-c")).toEqual([
      { day: 2, periods: [3, 4] },
      { day: 4, periods: [7, 8] },
      { day: 5, periods: [6] },
    ]);
    expect(getSubjectSchedule("MATEMATIK", "11-c")).toEqual([
      { day: 1, periods: [1, 2] },
      { day: 3, periods: [3, 4] },
      { day: 4, periods: [5, 6] },
    ]);
    expect(getSubjectSchedule("FIZIK", "11-c")).toEqual([
      { day: 1, periods: [5, 6] },
      { day: 3, periods: [5, 6] },
    ]);
    expect(getSubjectSchedule("KIMYA", "11-c")).toEqual([
      { day: 4, periods: [3, 4] },
      { day: 5, periods: [1, 2] },
    ]);
    expect(getSubjectSchedule("BIYOLOJI", "11-c")).toEqual([
      { day: 2, periods: [1, 2] },
      { day: 4, periods: [1, 2] },
    ]);
    expect(getSubjectSchedule("FELSEFE", "11-c")).toEqual([{ day: 2, periods: [5, 6] }]);
    expect(getSubjectSchedule("TARIH", "11-c")).toEqual([{ day: 3, periods: [1, 2] }]);
    expect(getSubjectSchedule("DIN_KULTURU", "11-c")).toEqual([{ day: 5, periods: [4, 5] }]);
    expect(getSubjectSchedule("COGRAFYA", "11-c")).toEqual([]);
  });
});
