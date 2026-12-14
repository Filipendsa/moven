"use client";

import { useEffect, useState } from "react";
import { Check, CalendarClock, Sparkles, User, Clock } from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import type {
  ResolvedScheduleItemDto,
  ScheduleProgressSummary,
} from "@/modules/schedule/domain/entities/ScheduleItem";
import type { SchoolCohortDto } from "@/modules/schedule/domain/entities/SchoolCohort";

interface ScheduleApiResponse {
  displayCohort: SchoolCohortDto;
  openCohort: SchoolCohortDto;
  isNextCohortWaitlist: boolean;
  items: ResolvedScheduleItemDto[];
  summary: ScheduleProgressSummary;
}

export default function ScheduleTimeline() {
  const { dict } = useDictionary();
  const [data, setData] = useState<ScheduleApiResponse | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/schedule")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: ScheduleApiResponse | null) => {
        if (active && payload) {
          setData(payload);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const items: ResolvedScheduleItemDto[] =
    data?.items ||
    dict.dates.items.map((item, idx) => ({
      id: `fallback-${idx}`,
      cohortId: "default",
      dateLabel: item.date,
      startDate: "",
      endDate: null,
      title: item.title,
      description: item.desc || null,
      speaker: null,
      timeLabel: null,
      category: /f[eé]rias|folga|recesso|pausa|break|recess|vacaciones/i.test(
        item.title
      )
        ? ("BREAK" as const)
        : ("CLASS" as const),
      topics: [],
      highlight: Boolean(item.highlight),
      statusOverride: "AUTO",
      sortOrder: idx + 1,
      isActive: true,
      resolvedStatus: "UPCOMING",
    }));

  const summary = data?.summary;
  const activeCohort = data?.displayCohort;

  return (
    <div className="space-y-6">
      {/* Active Cohort Header */}
      {activeCohort && (
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-moven-primary/10 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive border border-moven-primary/25 dark:border-moven-olive/35">
            <CalendarClock className="w-3.5 h-3.5" />
            {activeCohort.name}
          </span>
        </div>
      )}

      {summary?.isAllCompleted && (
        <div className="p-4 rounded-2xl bg-status-success/10 border border-status-success/30 text-sm text-ink flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-status-success flex-shrink-0" />
          <span>{dict.dates.allCompletedNotice}</span>
        </div>
      )}

      {/* Timeline List */}
      <ol className="relative ml-3 sm:ml-4 space-y-6">
        {items.map((item, idx) => {
          const isCompleted = item.resolvedStatus === "COMPLETED";
          const isCurrent = item.resolvedStatus === "CURRENT";
          const isNext = item.resolvedStatus === "NEXT";
          const isCanceled = item.resolvedStatus === "CANCELED";
          const isBreak = item.category === "BREAK";
          const isLast = idx === items.length - 1;

          return (
            <li key={item.id} className="relative pl-7 sm:pl-9">
              {/* Vertical connector line filled up to completed items */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[1px] top-4 bottom-[-28px] w-0.5 ${
                    isCompleted ? "bg-moven-olive" : "bg-line-strong"
                  }`}
                />
              )}

              {/* Timeline Node */}
              {isCompleted ? (
                <span
                  aria-hidden="true"
                  className="absolute -left-[9px] top-1 w-5 h-5 rounded-full bg-moven-olive text-[#0B2422] flex items-center justify-center shadow-xs"
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              ) : isCurrent ? (
                <span
                  aria-hidden="true"
                  className="absolute -left-[9px] top-1 w-5 h-5 rounded-full bg-moven-primary dark:bg-moven-olive border-2 border-moven-olive ring-4 ring-moven-olive/25"
                />
              ) : isNext ? (
                <span
                  aria-hidden="true"
                  className="absolute -left-[8px] top-1.5 w-4 h-4 rounded-full bg-canvas border-2 border-moven-primary dark:border-moven-olive ring-4 ring-moven-primary/15 dark:ring-moven-olive/20"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={`absolute -left-[6px] top-2 w-3 h-3 rounded-full bg-canvas border-2 ${
                    item.highlight
                      ? "border-moven-olive"
                      : "border-line-strong"
                  }`}
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-baseline">
                <span
                  className={`sm:col-span-3 font-heading font-semibold text-sm sm:text-base ${
                    isCompleted
                      ? "text-moven-olive-strong dark:text-moven-olive"
                      : "text-moven-secondary dark:text-moven-blue"
                  }`}
                >
                  {item.dateLabel}
                </span>

                <div className="sm:col-span-9 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-ink ${
                        isCanceled
                          ? "line-through opacity-60"
                          : item.highlight || isCurrent || isNext
                          ? "font-bold text-base sm:text-lg"
                          : "font-medium"
                      }`}
                    >
                      {item.title}
                      {item.category === "CLASS" &&
                      Array.isArray(item.topics) &&
                      item.topics.length > 0
                        ? ` — ${item.topics[0]}`
                        : ""}
                    </span>

                    {isBreak && !isCompleted && !isCanceled && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-sunken border border-line text-ink-muted">
                        {dict.dates.statusBadges.break}
                      </span>
                    )}
                    {!isBreak && isCurrent && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-moven-olive text-[#0B2422]">
                        {dict.dates.statusBadges.current}
                      </span>
                    )}
                    {!isBreak && isNext && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-moven-primary/12 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive">
                        {dict.dates.statusBadges.next}
                      </span>
                    )}
                    {isCanceled && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-status-danger/12 text-status-danger">
                        {dict.dates.statusBadges.canceled}
                      </span>
                    )}
                  </div>

                  {(item.speaker || item.timeLabel) && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-moven-primary dark:text-moven-olive pt-0.5">
                      {item.speaker && (
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 opacity-80" />
                          {item.speaker}
                        </span>
                      )}
                      {item.timeLabel && (
                        <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                          <Clock className="w-3.5 h-3.5 opacity-75" />
                          {item.timeLabel}
                        </span>
                      )}
                    </div>
                  )}

                  {item.description && (
                    <small
                      className={`block text-ink-muted text-xs sm:text-sm leading-relaxed ${
                        isCompleted ? "opacity-80" : ""
                      }`}
                    >
                      {item.description}
                    </small>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
