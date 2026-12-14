"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBrazilTodayIso = getBrazilTodayIso;
exports.resolveScheduleTimeline = resolveScheduleTimeline;
function getBrazilTodayIso(referenceDate = new Date()) {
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
function resolveScheduleTimeline(items, todayIso = getBrazilTodayIso()) {
    const activeSorted = [...items]
        .filter((item) => item.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.startDate.localeCompare(b.startDate));
    let foundCurrent = false;
    let assignedNext = false;
    const baseResolved = activeSorted.map((item) => {
        if (item.statusOverride === "CANCELED") {
            return { ...item, resolvedStatus: "CANCELED" };
        }
        if (item.statusOverride === "COMPLETED") {
            return { ...item, resolvedStatus: "COMPLETED" };
        }
        if (item.statusOverride === "CURRENT") {
            foundCurrent = true;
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
            foundCurrent = true;
            return { ...item, resolvedStatus: "CURRENT" };
        }
        return { ...item, resolvedStatus: "UPCOMING" };
    });
    const resolvedItems = baseResolved.map((item) => {
        if (!foundCurrent && !assignedNext && item.resolvedStatus === "UPCOMING") {
            assignedNext = true;
            return { ...item, resolvedStatus: "NEXT" };
        }
        return item;
    });
    const countable = resolvedItems.filter((item) => item.resolvedStatus !== "CANCELED");
    const completedCount = countable.filter((item) => item.resolvedStatus === "COMPLETED").length;
    const totalCount = countable.length;
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const nextClass = resolvedItems.find((item) => item.resolvedStatus === "CURRENT") ||
        resolvedItems.find((item) => item.resolvedStatus === "NEXT") ||
        resolvedItems.find((item) => item.resolvedStatus === "UPCOMING") ||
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
