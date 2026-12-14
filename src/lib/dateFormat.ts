import type { Locale } from "@/i18n/config";

const SHORT_MONTHS: Record<Locale, readonly string[]> = {
  pt: [
    "jan.",
    "fev.",
    "mar.",
    "abr.",
    "mai.",
    "jun.",
    "jul.",
    "ago.",
    "set.",
    "out.",
    "nov.",
    "dez.",
  ],
  es: [
    "ene.",
    "feb.",
    "mar.",
    "abr.",
    "may.",
    "jun.",
    "jul.",
    "ago.",
    "sep.",
    "oct.",
    "nov.",
    "dic.",
  ],
  en: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
};

interface ParsedIsoDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

function parseIsoParts(iso: string): ParsedIsoDate | null {
  const trimmed = iso.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);

  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  return { year, month, day };
}

function formatYear2(year: number): string {
  return String(year).slice(-2).padStart(2, "0");
}

/**
 * Formats an ISO date (`YYYY-MM-DD`) as numeric day + abbreviated month + 2-digit year.
 * Examples: `7 fev. 27` (PT), `7 feb. 27` (ES), `7 Feb 27` (EN).
 */
export function formatCompactDate(iso: string, locale: Locale): string {
  const parsed = parseIsoParts(iso);
  if (!parsed) return iso;

  const monthLabel = SHORT_MONTHS[locale][parsed.month - 1];
  return `${parsed.day} ${monthLabel} ${formatYear2(parsed.year)}`;
}

/**
 * Formats an ISO date or inclusive range (`startIso` .. `endIso`) compactly.
 * Same month/year collapses to `19–29 jul. 27`; different months/years stay unambiguous.
 */
export function formatCompactDateRange(
  startIso: string,
  endIso: string | null | undefined,
  locale: Locale
): string {
  if (!endIso || endIso === startIso) {
    return formatCompactDate(startIso, locale);
  }

  const start = parseIsoParts(startIso);
  const end = parseIsoParts(endIso);
  if (!start || !end) {
    return formatCompactDate(startIso, locale);
  }

  const months = SHORT_MONTHS[locale];
  const endMonth = months[end.month - 1];
  const endYear2 = formatYear2(end.year);

  if (start.year === end.year && start.month === end.month) {
    return `${start.day}–${end.day} ${endMonth} ${endYear2}`;
  }

  const startMonth = months[start.month - 1];
  if (start.year === end.year) {
    return `${start.day} ${startMonth}–${end.day} ${endMonth} ${endYear2}`;
  }

  const startYear2 = formatYear2(start.year);
  return `${start.day} ${startMonth} ${startYear2}–${end.day} ${endMonth} ${endYear2}`;
}
