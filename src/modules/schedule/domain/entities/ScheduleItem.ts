export type ScheduleStatusOverride =
  | "AUTO"
  | "COMPLETED"
  | "CURRENT"
  | "UPCOMING"
  | "CANCELED";

export type ScheduleItemCategory = "CLASS" | "BREAK" | "EVENT";

export type ResolvedScheduleStatus =
  | "COMPLETED"
  | "CURRENT"
  | "NEXT"
  | "UPCOMING"
  | "CANCELED";

export interface ScheduleItemDto {
  id: string;
  cohortId: string;
  dateLabel: string;
  startDate: string;
  endDate: string | null;
  title: string;
  description: string | null;
  speaker: string | null;
  timeLabel: string | null;
  category: ScheduleItemCategory;
  topics: string[];
  highlight: boolean;
  statusOverride: ScheduleStatusOverride;
  sortOrder: number;
  isActive: boolean;
}

export interface ResolvedScheduleItemDto extends ScheduleItemDto {
  resolvedStatus: ResolvedScheduleStatus;
}

export interface ScheduleProgressSummary {
  todayIso: string;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  isAllCompleted: boolean;
  nextClass: ResolvedScheduleItemDto | null;
}

export function getBrazilTodayIso(referenceDate: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(referenceDate);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function resolveScheduleTimeline(
  items: ScheduleItemDto[],
  todayIso: string = getBrazilTodayIso()
): {
  items: ResolvedScheduleItemDto[];
  summary: ScheduleProgressSummary;
} {
  const activeSorted = [...items]
    .filter((item) => item.isActive)
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder || a.startDate.localeCompare(b.startDate)
    );

  let foundCurrent = false;
  let assignedNext = false;

  const baseResolved: ResolvedScheduleItemDto[] = activeSorted.map((item) => {
    if (item.statusOverride === "CANCELED") {
      return { ...item, resolvedStatus: "CANCELED" };
    }
    if (item.statusOverride === "COMPLETED") {
      return { ...item, resolvedStatus: "COMPLETED" };
    }
    if (item.statusOverride === "CURRENT") {
      if (item.category === "CLASS") {
        foundCurrent = true;
      }
      return { ...item, resolvedStatus: "CURRENT" };
    }
    if (item.statusOverride === "UPCOMING") {
      return { ...item, resolvedStatus: "UPCOMING" };
    }

    const effectiveEnd = item.endDate || item.startDate;
    if (todayIso > effectiveEnd) {
      return { ...item, resolvedStatus: "COMPLETED" };
    }
    if (todayIso >= item.startDate && todayIso <= effectiveEnd) {
      if (item.category === "CLASS") {
        foundCurrent = true;
      }
      return { ...item, resolvedStatus: "CURRENT" };
    }
    return { ...item, resolvedStatus: "UPCOMING" };
  });

  const resolvedItems = baseResolved.map((item) => {
    if (
      !foundCurrent &&
      !assignedNext &&
      item.category === "CLASS" &&
      item.resolvedStatus === "UPCOMING"
    ) {
      assignedNext = true;
      return { ...item, resolvedStatus: "NEXT" as const };
    }
    return item;
  });

  const countable = resolvedItems.filter(
    (item) => item.resolvedStatus !== "CANCELED" && item.category !== "BREAK"
  );
  const completedCount = countable.filter(
    (item) => item.resolvedStatus === "COMPLETED"
  ).length;
  const totalCount = countable.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const classItems = resolvedItems.filter((item) => item.category === "CLASS");
  const nextClass =
    classItems.find((item) => item.resolvedStatus === "CURRENT") ||
    classItems.find((item) => item.resolvedStatus === "NEXT") ||
    classItems.find((item) => item.resolvedStatus === "UPCOMING") ||
    null;

  return {
    items: resolvedItems,
    summary: {
      todayIso,
      completedCount,
      totalCount,
      progressPercent,
      isAllCompleted: totalCount > 0 && completedCount === totalCount,
      nextClass,
    },
  };
}

export function extractClassTopics(items: ScheduleItemDto[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const sorted = [...items]
    .filter((item) => item.isActive && item.category === "CLASS")
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder || a.startDate.localeCompare(b.startDate)
    );

  for (const item of sorted) {
    for (const rawTopic of item.topics || []) {
      const topic = rawTopic.trim();
      if (!topic) continue;
      const key = topic.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(topic);
    }
  }

  return result;
}
