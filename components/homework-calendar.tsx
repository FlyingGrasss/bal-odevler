"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { HOMEWORK_SUBJECT_LABELS } from "@/lib/constants";
import {
  buildMonthGrid,
  formatLongDateOnly,
  monthLabel,
  monthOfDateOnly,
  shiftMonth,
} from "@/lib/homework-display";
import type { HomeworkDto, HomeworkSubjectValue } from "@/lib/homework-types";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const SUBJECT_SHORT_LABELS: Record<HomeworkSubjectValue, string> = {
  EDEBIYAT: "Ede",
  MATEMATIK: "Mat",
  FIZIK: "Fiz",
  KIMYA: "Kim",
  BIYOLOJI: "Biy",
  FELSEFE: "Fel",
  TARIH: "Tar",
  COGRAFYA: "Coğ",
  DIN_KULTURU: "Din",
};

type Props = {
  homework: HomeworkDto[];
  today: string;
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  completedSet: ReadonlySet<string>;
  hideCompleted: boolean;
};

export function HomeworkCalendar({ homework, today, selectedDate, onSelectDate, completedSet, hideCompleted }: Props) {
  const [visibleMonth, setVisibleMonth] = useState(() => monthOfDateOnly(today));

  const itemsByDate = useMemo(() => {
    const map = new Map<string, HomeworkDto[]>();
    for (const item of homework) {
      if (!item.dueDate) continue;
      if (hideCompleted && completedSet.has(item.id)) continue;
      const items = map.get(item.dueDate);
      if (items) items.push(item);
      else map.set(item.dueDate, [item]);
    }
    return map;
  }, [homework, hideCompleted, completedSet]);

  const days = useMemo(
    () => buildMonthGrid(visibleMonth.year, visibleMonth.month),
    [visibleMonth],
  );

  const monthItems = days.reduce((total, date) => {
    const dayMonth = monthOfDateOnly(date);
    if (dayMonth.year !== visibleMonth.year || dayMonth.month !== visibleMonth.month) return total;
    return total + (itemsByDate.get(date)?.length ?? 0);
  }, 0);
  const undatedCount = homework.filter(
    (item) => !item.dueDate && !(hideCompleted && completedSet.has(item.id)),
  ).length;

  return (
    <section aria-label="Ödev takvimi" className="paper-card p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Takvim</p>
          <h2 className="mt-1 text-2xl font-black tracking-tight">{monthLabel(visibleMonth.year, visibleMonth.month)}</h2>
          <p className="mt-1 text-xs font-semibold text-muted">
            {monthItems ? `Bu ay ${monthItems} ödev var.` : "Bu ay ödev yok."}
          </p>
        </div>
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setVisibleMonth((current) => shiftMonth(current.year, current.month, -1))}
            aria-label="Önceki ay"
            className="grid size-9 place-items-center rounded-xl border border-line bg-white text-muted transition hover:border-bal/35 hover:text-ink"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              setVisibleMonth(monthOfDateOnly(today));
              onSelectDate(today);
            }}
            className="h-9 rounded-xl border border-line bg-white px-3 text-xs font-black text-bal transition hover:border-bal/35 hover:bg-bal-soft"
          >
            Bugün
          </button>
          <button
            type="button"
            onClick={() => setVisibleMonth((current) => shiftMonth(current.year, current.month, 1))}
            aria-label="Sonraki ay"
            className="grid size-9 place-items-center rounded-xl border border-line bg-white text-muted transition hover:border-bal/35 hover:text-ink"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div role="group" aria-label="Aylık ödev takvimi" className="mt-4">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black uppercase tracking-wide text-muted sm:gap-1.5">
          {WEEKDAY_LABELS.map((label) => (
            <span key={label} className="py-1">{label}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {days.map((date) => {
            const dayMonth = monthOfDateOnly(date);
            const inMonth = dayMonth.year === visibleMonth.year && dayMonth.month === visibleMonth.month;
            const items = itemsByDate.get(date) ?? [];
            const count = items.length;
            const selected = selectedDate === date;
            const isToday = date === today;

            return (
              <button
                key={date}
                type="button"
                onClick={() => {
                  if (!inMonth) setVisibleMonth(dayMonth);
                  onSelectDate(selected ? null : date);
                }}
                aria-pressed={selected}
                aria-label={`${formatLongDateOnly(date)}${count ? `, ${count} ödev` : ", ödev yok"}`}
                className={cn(
                  "relative flex min-h-16 flex-col items-stretch gap-1 rounded-xl border p-1 text-left transition sm:min-h-24 sm:p-1.5",
                  inMonth
                    ? "border-line bg-white hover:border-bal/35 hover:bg-bal-soft/40"
                    : "border-transparent bg-paper-deep/35 hover:border-line",
                  selected ? "border-bal bg-bal text-white shadow-md hover:bg-bal" : null,
                )}
              >
                <span className="flex items-center justify-between gap-1">
                  <span
                    className={cn(
                      "grid size-6 place-items-center rounded-full text-xs font-black tabular-nums",
                      inMonth ? "text-ink" : "text-muted/60",
                      isToday ? "bg-bal text-white" : null,
                      selected && !isToday ? "bg-white/15 text-white" : null,
                    )}
                  >
                    {Number(date.slice(8, 10))}
                  </span>
                  {count ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[9px] font-black tabular-nums",
                        selected ? "bg-white/20 text-white" : "bg-bal-soft text-bal",
                      )}
                    >
                      {count}
                    </span>
                  ) : null}
                </span>

                {count ? (
                  <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                    {items.slice(0, 2).map((item) => (
                      <span
                        key={item.id}
                        title={`${HOMEWORK_SUBJECT_LABELS[item.subject]}: ${item.title}`}
                        className={cn(
                          "min-w-0 truncate rounded px-1 py-0.5 text-[9px] font-bold leading-3",
                          selected ? "bg-white/15 text-white" : "bg-bal-soft text-bal",
                        )}
                      >
                        {SUBJECT_SHORT_LABELS[item.subject]} · {item.title}
                      </span>
                    ))}
                    {count > 2 ? (
                      <span className={cn("px-1 text-[9px] font-black", selected ? "text-white/75" : "text-muted")}>
                        +{count - 2} ödev
                      </span>
                    ) : null}
                  </span>
                ) : null}

                {count ? (
                  <span aria-hidden="true" className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 gap-0.5 sm:hidden">
                    {items.slice(0, 3).map((item) => (
                      <span
                        key={item.id}
                        className={cn("size-1 rounded-full", selected ? "bg-white/80" : "bg-bal")}
                      />
                    ))}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {undatedCount ? (
        <p className="mt-3 text-xs font-semibold text-muted">
          {undatedCount} ödev tarihsiz; takvimde görünmüyor, aşağıdaki listede.
        </p>
      ) : null}
    </section>
  );
}
