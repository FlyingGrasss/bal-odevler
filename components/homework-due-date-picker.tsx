"use client";

import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { HOMEWORK_SUBJECT_LABELS } from "@/lib/constants";
import {
  buildMonthGrid,
  formatDateOnly,
  formatLongDateOnly,
  monthLabel,
  monthOfDateOnly,
  shiftMonth,
  todayDateOnly,
  weekdayOfDateOnly,
} from "@/lib/homework-display";
import type { HomeworkSubjectValue } from "@/lib/homework-types";
import {
  CLASS_SCHEDULE_UPDATED,
  WEEKDAY_SHORT,
  formatScheduleSlot,
  getSubjectSchedule,
  hasClassSchedule,
} from "@/lib/schedule";
import { cn } from "@/lib/utils";

type Props = {
  subject: HomeworkSubjectValue;
  classSlug: string;
  className: string;
  name: string;
  defaultValue?: string | null;
  today?: string;
};

export function HomeworkDueDatePicker({ subject, classSlug, className, name, defaultValue = "", today = todayDateOnly() }: Props) {
  const groupId = useId();
  const initialValue = defaultValue || "";
  const [value, setValue] = useState(initialValue);
  const [visibleMonth, setVisibleMonth] = useState(() => monthOfDateOnly(initialValue || today));

  const scheduleByDay = useMemo(() => {
    const map = new Map<number, ReturnType<typeof getSubjectSchedule>[number]>();
    for (const slot of getSubjectSchedule(subject, classSlug)) map.set(slot.day, slot);
    return map;
  }, [subject, classSlug]);

  const days = useMemo(
    () => buildMonthGrid(visibleMonth.year, visibleMonth.month),
    [visibleMonth],
  );

  const slots = getSubjectSchedule(subject, classSlug);
  const scheduleDate = CLASS_SCHEDULE_UPDATED[classSlug];

  return (
    <div className="rounded-2xl border border-line bg-paper p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-sm font-black">
          <CalendarDays size={16} aria-hidden="true" className="shrink-0 text-bal" />
          <span className="truncate">{value ? formatDateOnly(value) : "Tarih seçilmedi"}</span>
        </span>
        {value ? (
          <button
            type="button"
            onClick={() => setValue("")}
            aria-label="Teslim tarihini temizle"
            className="grid size-7 shrink-0 place-items-center rounded-lg text-muted hover:bg-black/5 hover:text-ink"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setVisibleMonth((current) => shiftMonth(current.year, current.month, -1))}
          aria-label="Önceki ay"
          className="grid size-7 place-items-center rounded-lg border border-line bg-white text-muted transition hover:border-bal/35 hover:text-ink"
        >
          <ChevronLeft size={14} />
        </button>
        <p className="text-xs font-black text-ink">{monthLabel(visibleMonth.year, visibleMonth.month)}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setVisibleMonth(monthOfDateOnly(today));
              setValue(today);
            }}
            className="rounded-lg px-2 py-1 text-[10px] font-black text-bal transition hover:bg-bal-soft"
          >
            Bugün
          </button>
          <button
            type="button"
            onClick={() => setVisibleMonth((current) => shiftMonth(current.year, current.month, 1))}
            aria-label="Sonraki ay"
            className="grid size-7 place-items-center rounded-lg border border-line bg-white text-muted transition hover:border-bal/35 hover:text-ink"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div role="group" aria-labelledby={groupId} className="mt-2">
        <p id={groupId} className="sr-only">Teslim günü takvimi</p>
        <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-black uppercase tracking-wide text-muted">
          {WEEKDAY_SHORT.map((label) => (
            <span key={label} className="py-1">{label}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((date) => {
            const dayMonth = monthOfDateOnly(date);
            const inMonth = dayMonth.year === visibleMonth.year && dayMonth.month === visibleMonth.month;
            const slot = scheduleByDay.get(weekdayOfDateOnly(date));
            const selected = value === date;
            const isToday = date === today;

            return (
              <button
                key={date}
                type="button"
                onClick={() => {
                  setValue(selected ? "" : date);
                  if (!inMonth) setVisibleMonth(dayMonth);
                }}
                aria-pressed={selected}
                aria-label={`${formatLongDateOnly(date)}${slot ? `, ${HOMEWORK_SUBJECT_LABELS[subject]} dersi var` : ""}`}
                className={cn(
                  "relative grid h-9 place-items-center rounded-lg border text-xs font-bold tabular-nums transition",
                  inMonth
                    ? "border-line bg-white text-ink hover:border-bal/40 hover:bg-bal-soft"
                    : "border-transparent text-muted/55 hover:bg-paper-deep",
                  slot && inMonth ? "bg-bal-soft/70 text-bal" : null,
                  isToday ? "ring-2 ring-bal/25" : null,
                  selected ? "border-bal bg-bal text-white shadow-sm ring-0" : null,
                )}
              >
                {Number(date.slice(8, 10))}
                {slot ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-1 size-1 rounded-full",
                      selected ? "bg-white" : "bg-bal",
                    )}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-2 text-[11px] leading-5 text-muted">
        <span className="font-black text-ink">{HOMEWORK_SUBJECT_LABELS[subject]}</span>
        {" · "}
        {hasClassSchedule(classSlug)
          ? `${className} programı: ${slots.length ? slots.map(formatScheduleSlot).join(" · ") : "bu ders programda yok"}`
          : `${className} için ders programı henüz eklenmedi.`}
      </p>
      {scheduleDate ? <p className="mt-0.5 text-[10px] leading-4 text-muted">Program tarihi: {scheduleDate}</p> : null}

      <input type="hidden" name={name} value={value} />
    </div>
  );
}
