import { getBrazilTodayIso } from "@/modules/schedule/domain/entities/ScheduleItem";

export interface PixInstallmentOption {
  installments: number;
  perInstallmentCents: number;
  label: string;
}

export interface PixInstallmentSchedule {
  todayIso: string;
  deadlineIso: string;
  deadlineFormatted: string;
  dueDatesIso: string[];
  maxInstallments: number;
  isInstallmentAvailable: boolean;
}

function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split("-").map((n) => parseInt(n, 10));
  return {
    year: Number.isFinite(y) ? y : 2027,
    month: Number.isFinite(m) ? m : 6,
    day: Number.isFinite(d) ? d : 10,
  };
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatIsoPtBr(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export class PixInstallmentCalculator {
  public static getSchedule(
    deadlineIso: string = "2027-06-10",
    todayIso: string = getBrazilTodayIso()
  ): PixInstallmentSchedule {
    const deadlineFormatted = formatIsoPtBr(deadlineIso);

    if (todayIso > deadlineIso) {
      return {
        todayIso,
        deadlineIso,
        deadlineFormatted,
        dueDatesIso: [],
        maxInstallments: 0,
        isInstallmentAvailable: false,
      };
    }

    const today = parseIsoDate(todayIso);
    const deadline = parseIsoDate(deadlineIso);
    const dueDay = deadline.day;

    // First monthly due date strictly after todayIso on day `dueDay`
    let curYear = today.year;
    let curMonth = today.month;
    if (today.day >= dueDay) {
      curMonth += 1;
      if (curMonth > 12) {
        curMonth = 1;
        curYear += 1;
      }
    }

    const dueDatesIso: string[] = [];
    for (let guard = 0; guard < 24; guard++) {
      const candidate = toIso(curYear, curMonth, dueDay);
      if (candidate > deadlineIso) break;
      dueDatesIso.push(candidate);
      curMonth += 1;
      if (curMonth > 12) {
        curMonth = 1;
        curYear += 1;
      }
    }

    return {
      todayIso,
      deadlineIso,
      deadlineFormatted,
      dueDatesIso,
      maxInstallments: dueDatesIso.length,
      isInstallmentAvailable: dueDatesIso.length >= 2,
    };
  }

  public static buildOptions(params: {
    totalAmountCents: number;
    deadlineIso?: string;
    todayIso?: string;
  }): {
    schedule: PixInstallmentSchedule;
    options: PixInstallmentOption[];
  } {
    const schedule = this.getSchedule(params.deadlineIso, params.todayIso);
    const maxN = Math.max(1, schedule.maxInstallments);

    const options: PixInstallmentOption[] = [];
    for (let n = 1; n <= maxN; n++) {
      const perInstallmentCents = Math.round(params.totalAmountCents / n);
      const formatted = (perInstallmentCents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
      options.push({
        installments: n,
        perInstallmentCents,
        label:
          n === 1
            ? `À vista no Pix (${formatted})`
            : `${n}x de ${formatted} no Pix (até ${schedule.deadlineFormatted})`,
      });
    }

    return { schedule, options };
  }

  public static resolveFirstChargeCents(
    totalAmountCents: number,
    installments: number
  ): number {
    if (installments <= 1) return totalAmountCents;
    return Math.round(totalAmountCents / installments);
  }
}
