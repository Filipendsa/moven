import {
  CreateCohortInput,
  CreateScheduleItemInput,
  IScheduleRepository,
  UpdateCohortInput,
  UpdateScheduleItemInput,
} from "../domain/repositories/IScheduleRepository";
import { SchoolCohortDto } from "../domain/entities/SchoolCohort";
import {
  ScheduleItemCategory,
  ScheduleItemDto,
} from "../domain/entities/ScheduleItem";
import { supabaseServer } from "@/shared/infrastructure/supabase/server";
import { publicEnv } from "@/shared/config/env";

const DEFAULT_COHORTS: SchoolCohortDto[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "Turma 1 · 2026/2027",
    slug: "turma-1-2026-2027",
    enrollmentOpenDate: "2026-11-14",
    enrollmentCutoffDate: "2027-02-07",
    startDate: "2026-11-29",
    endDate: "2027-08-07",
    pixInstallmentDeadline: "2027-06-10",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Turma 2 · 2027/2028",
    slug: "turma-2-2027-2028",
    enrollmentOpenDate: "2027-02-08",
    enrollmentCutoffDate: "2027-11-30",
    startDate: "2027-08-15",
    endDate: "2028-06-30",
    pixInstallmentDeadline: "2028-06-10",
    isActive: true,
    sortOrder: 2,
  },
];

const DEFAULT_ITEMS: ScheduleItemDto[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "14/11/2026",
    startDate: "2026-11-14",
    endDate: null,
    title: "Lançamento no culto de sábado",
    description: "Inscrições abertas na saída do culto",
    speaker: null,
    timeLabel: null,
    category: "EVENT",
    topics: [],
    highlight: true,
    statusOverride: "AUTO",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "29/11/2026",
    startDate: "2026-11-29",
    endDate: null,
    title: "Aula inaugural (Encontro 1)",
    description:
      "Teórica: Porque você é necessário / Porque você precisa ser um missionário · Prática: DBS (Estudo Bíblico por Descoberta)",
    speaker: "Pr. Rafa da Cunha",
    timeLabel: "16h às 19h",
    category: "CLASS",
    topics: [
      "Chamado e propósito missionário",
      "Estudo bíblico por descoberta (DBS)",
    ],
    highlight: true,
    statusOverride: "AUTO",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "13/12/2026",
    startDate: "2026-12-13",
    endDate: null,
    title: "Encontro 2",
    description:
      "Teórica: Sou um missionário porque creio / Fazendo a coisa certa pelos motivos certos · Prática: Como dar estudo bíblico",
    speaker: "Pr. Vinícius Caetano",
    timeLabel: "16h às 19h",
    category: "CLASS",
    topics: [
      "Identidade e motivação missionária",
      "Como dar estudo bíblico",
    ],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "27/12 a 06/02/2027",
    startDate: "2026-12-27",
    endDate: "2027-02-06",
    title: "Férias / Pausa de fim de ano",
    description: "Recesso entre dezembro e início de fevereiro",
    speaker: null,
    timeLabel: null,
    category: "BREAK",
    topics: [],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "07/02/2027",
    startDate: "2027-02-07",
    endDate: null,
    title: "Encontro 3",
    description:
      "Pr. Alídio — Teoria: Abrindo a lata · Prática: Arrecadação | Pr. Patrick Ferreira — Teoria: Entendendo o que é a cultura",
    speaker: "Pr. Alídio e Pr. Patrick Ferreira",
    timeLabel: "16h às 19h",
    category: "CLASS",
    topics: [
      "Arrecadação e preparo prático",
      "Cultura e contextualização",
    ],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 5,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "21/02/2027",
    startDate: "2027-02-21",
    endDate: null,
    title: "Encontro 4",
    description:
      "Teórica: Vença seus estereótipos / Modelo encarnacional de contextualização (Pr. Robson Meira) · Prática: Evangelismo (Pr. Rafael Cunha)",
    speaker: "Pr. Robson Meira e Pr. Rafael Cunha",
    timeLabel: "16h às 19h",
    category: "CLASS",
    topics: [
      "Vencendo estereótipos e modelo encarnacional",
      "Evangelismo",
    ],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 6,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222207",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "07/03/2027",
    startDate: "2027-03-07",
    endDate: null,
    title: "Encontro 5",
    description:
      "Teórica: Saúde mental (Dr. Pablo Canalis) · Teórica: Primeiros socorros (Dr. Albert) · Prática: DBS (debates)",
    speaker: "Dr. Pablo Canalis e Dr. Albert",
    timeLabel: "16h às 19h",
    category: "CLASS",
    topics: ["Saúde mental", "Primeiros socorros", "DBS (debates)"],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 7,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222208",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "30/04 a 02/05",
    startDate: "2027-04-30",
    endDate: "2027-05-02",
    title: "Retiro de comunhão e consagração",
    description: null,
    speaker: null,
    timeLabel: null,
    category: "EVENT",
    topics: [],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 8,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222209",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "16/05/2027",
    startDate: "2027-05-16",
    endDate: null,
    title: "Visita de choque cultural",
    description: "Mesquita e comunidade árabe",
    speaker: null,
    timeLabel: null,
    category: "EVENT",
    topics: [],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 9,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222210",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "12/06/2027",
    startDate: "2027-06-12",
    endDate: null,
    title: "Formatura e culto de envio",
    description: null,
    speaker: null,
    timeLabel: null,
    category: "EVENT",
    topics: [],
    highlight: true,
    statusOverride: "AUTO",
    sortOrder: 10,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222211",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "19 a 29/07/2027",
    startDate: "2027-07-19",
    endDate: "2027-07-29",
    title: "Missão Amazonas",
    description: "10 dias de serviço de barco pelas comunidades ribeirinhas",
    speaker: null,
    timeLabel: null,
    category: "EVENT",
    topics: [],
    highlight: true,
    statusOverride: "AUTO",
    sortOrder: 11,
    isActive: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222212",
    cohortId: "11111111-1111-4111-8111-111111111101",
    dateLabel: "07/08/2027",
    startDate: "2027-08-07",
    endDate: null,
    title: "Culto de retorno",
    description: "Relatório, fotos e testemunhos",
    speaker: null,
    timeLabel: null,
    category: "EVENT",
    topics: [],
    highlight: false,
    statusOverride: "AUTO",
    sortOrder: 12,
    isActive: true,
  },
];

interface CohortRow {
  id: string;
  name: string;
  slug: string;
  enrollment_open_date: string;
  enrollment_cutoff_date: string;
  start_date: string;
  end_date: string | null;
  pix_installment_deadline: string;
  is_active: boolean;
  sort_order: number;
}

interface ScheduleItemRow {
  id: string;
  cohort_id: string;
  date_label: string;
  start_date: string;
  end_date: string | null;
  title: string;
  description: string | null;
  speaker?: string | null;
  time_label?: string | null;
  category?: ScheduleItemCategory | null;
  topics?: string[] | null;
  highlight: boolean;
  status_override: ScheduleItemDto["statusOverride"];
  sort_order: number;
  is_active: boolean;
}

function inferCategory(row: Pick<ScheduleItemRow, "title" | "description" | "category">): ScheduleItemCategory {
  if (row.category === "CLASS" || row.category === "BREAK" || row.category === "EVENT") {
    return row.category;
  }
  const text = `${row.title} ${row.description || ""}`;
  if (/f[eé]rias|folga|recesso|pausa/i.test(text)) {
    return "BREAK";
  }
  if (/lan[çc]amento|retiro|choque cultural|formatura|miss[aã]o amazonas|culto de retorno/i.test(text)) {
    return "EVENT";
  }
  return "CLASS";
}

function isMissingColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "42703" ||
    err.code === "PGRST204" ||
    Boolean(
      err.message &&
        /category|topics|speaker|time_label/i.test(err.message) &&
        /column|schema/i.test(err.message)
    )
  );
}

function parseLegacyTitleParts(
  row: ScheduleItemRow,
  category: ScheduleItemCategory
): {
  title: string;
  speaker: string | null;
  timeLabel: string | null;
} {
  let cleanTitle = row.title;
  let speaker = row.speaker ?? null;
  let timeLabel = row.time_label ?? null;

  if (!speaker && cleanTitle.includes("·")) {
    const idx = cleanTitle.lastIndexOf("·");
    const candidateSpeaker = cleanTitle.slice(idx + 1).trim();
    if (candidateSpeaker) {
      speaker = candidateSpeaker;
      cleanTitle = cleanTitle.slice(0, idx).trim();
    }
  }

  const timeMatch = /,?\s*das\s+(\d{1,2}h(?:\s*[àa]s\s*\d{1,2}h)?)/i.exec(
    cleanTitle
  );
  if (timeMatch) {
    if (!timeLabel) {
      timeLabel = timeMatch[1].trim();
    }
    cleanTitle = cleanTitle.replace(timeMatch[0], "").trim();
  }

  if (category === "CLASS" && !timeLabel) {
    timeLabel = "16h às 19h";
  }

  return { title: cleanTitle, speaker, timeLabel };
}

function mapCohort(row: CohortRow): SchoolCohortDto {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    enrollmentOpenDate: row.enrollment_open_date,
    enrollmentCutoffDate: row.enrollment_cutoff_date,
    startDate: row.start_date,
    endDate: row.end_date,
    pixInstallmentDeadline: row.pix_installment_deadline || "2027-06-10",
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

function mapItem(row: ScheduleItemRow): ScheduleItemDto {
  const category = inferCategory(row);
  const parsed = parseLegacyTitleParts(row, category);
  return {
    id: row.id,
    cohortId: row.cohort_id,
    dateLabel: row.date_label,
    startDate: row.start_date,
    endDate: row.end_date,
    title: parsed.title,
    description: row.description,
    speaker: parsed.speaker,
    timeLabel: parsed.timeLabel,
    category,
    topics: Array.isArray(row.topics) ? row.topics : [],
    highlight: row.highlight,
    statusOverride: row.status_override,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

function slugify(value: string): string {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `turma-${Date.now()}`
  );
}

export class SupabaseScheduleRepository implements IScheduleRepository {
  private static cohortsMemory: SchoolCohortDto[] = [...DEFAULT_COHORTS];
  private static itemsMemory: ScheduleItemDto[] = [...DEFAULT_ITEMS];

  async listCohorts(): Promise<SchoolCohortDto[]> {
    if (publicEnv.isSupabaseConfigured) {
      try {
        const { data, error } = await supabaseServer
          .from("school_cohorts")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("start_date", { ascending: true });

        if (!error && data && data.length > 0) {
          return (data as CohortRow[]).map(mapCohort);
        }
      } catch (err) {
        console.warn("Fallback to default school_cohorts:", err);
      }
    }
    return [...SupabaseScheduleRepository.cohortsMemory];
  }

  async createCohort(input: CreateCohortInput): Promise<SchoolCohortDto> {
    const id = crypto.randomUUID();
    const row = {
      id,
      name: input.name.trim(),
      slug: input.slug?.trim() || slugify(input.name),
      enrollment_open_date: input.enrollmentOpenDate,
      enrollment_cutoff_date: input.enrollmentCutoffDate,
      start_date: input.startDate,
      end_date: input.endDate || null,
      pix_installment_deadline: input.pixInstallmentDeadline || "2027-06-10",
      is_active: input.isActive ?? true,
      sort_order: input.sortOrder ?? 10,
    };

    if (publicEnv.isSupabaseConfigured) {
      const { data, error } = await supabaseServer
        .from("school_cohorts")
        .insert(row)
        .select("*")
        .single();
      if (!error && data) {
        return mapCohort(data as CohortRow);
      }
      if (error) {
        throw new Error(error.message);
      }
    }

    const created = mapCohort(row);
    SupabaseScheduleRepository.cohortsMemory.push(created);
    return created;
  }

  async updateCohort(input: UpdateCohortInput): Promise<SchoolCohortDto> {
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (input.name !== undefined) updates.name = input.name.trim();
    if (input.slug !== undefined) updates.slug = input.slug.trim();
    if (input.enrollmentOpenDate !== undefined)
      updates.enrollment_open_date = input.enrollmentOpenDate;
    if (input.enrollmentCutoffDate !== undefined)
      updates.enrollment_cutoff_date = input.enrollmentCutoffDate;
    if (input.startDate !== undefined) updates.start_date = input.startDate;
    if (input.endDate !== undefined) updates.end_date = input.endDate || null;
    if (input.pixInstallmentDeadline !== undefined)
      updates.pix_installment_deadline = input.pixInstallmentDeadline;
    if (input.isActive !== undefined) updates.is_active = input.isActive;
    if (input.sortOrder !== undefined) updates.sort_order = input.sortOrder;

    if (publicEnv.isSupabaseConfigured) {
      const { data, error } = await supabaseServer
        .from("school_cohorts")
        .update(updates)
        .eq("id", input.id)
        .select("*")
        .single();
      if (!error && data) {
        return mapCohort(data as CohortRow);
      }
      if (error) {
        throw new Error(error.message);
      }
    }

    const idx = SupabaseScheduleRepository.cohortsMemory.findIndex(
      (c) => c.id === input.id
    );
    if (idx === -1) throw new Error("Turma não encontrada.");
    const current = SupabaseScheduleRepository.cohortsMemory[idx];
    const next: SchoolCohortDto = {
      ...current,
      name: input.name ?? current.name,
      slug: input.slug ?? current.slug,
      enrollmentOpenDate:
        input.enrollmentOpenDate ?? current.enrollmentOpenDate,
      enrollmentCutoffDate:
        input.enrollmentCutoffDate ?? current.enrollmentCutoffDate,
      startDate: input.startDate ?? current.startDate,
      endDate: input.endDate !== undefined ? input.endDate : current.endDate,
      pixInstallmentDeadline:
        input.pixInstallmentDeadline ?? current.pixInstallmentDeadline,
      isActive: input.isActive ?? current.isActive,
      sortOrder: input.sortOrder ?? current.sortOrder,
    };
    SupabaseScheduleRepository.cohortsMemory[idx] = next;
    return next;
  }

  async listItems(cohortId?: string): Promise<ScheduleItemDto[]> {
    if (publicEnv.isSupabaseConfigured) {
      try {
        let query = supabaseServer
          .from("schedule_items")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("start_date", { ascending: true });

        if (cohortId) {
          query = query.eq("cohort_id", cohortId);
        }

        const { data, error } = await query;
        if (!error && data && (data.length > 0 || cohortId)) {
          return (data as ScheduleItemRow[]).map(mapItem);
        }
      } catch (err) {
        console.warn("Fallback to default schedule_items:", err);
      }
    }

    const list = SupabaseScheduleRepository.itemsMemory;
    return cohortId ? list.filter((i) => i.cohortId === cohortId) : [...list];
  }

  async createItem(input: CreateScheduleItemInput): Promise<ScheduleItemDto> {
    const id = crypto.randomUUID();
    const baseRow = {
      id,
      cohort_id: input.cohortId,
      date_label: input.dateLabel.trim(),
      start_date: input.startDate,
      end_date: input.endDate || null,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      highlight: Boolean(input.highlight),
      status_override: input.statusOverride || "AUTO",
      sort_order: input.sortOrder ?? 99,
      is_active: input.isActive ?? true,
    };
    const row = {
      ...baseRow,
      speaker: input.speaker?.trim() || null,
      time_label:
        input.timeLabel !== undefined
          ? input.timeLabel?.trim() || null
          : input.category === "CLASS" || !input.category
          ? "16h às 19h"
          : null,
      category: input.category || "CLASS",
      topics: input.category === "BREAK" || input.category === "EVENT" ? [] : input.topics || [],
    };

    if (publicEnv.isSupabaseConfigured) {
      let { data, error } = await supabaseServer
        .from("schedule_items")
        .insert(row)
        .select("*")
        .single();
      if (isMissingColumnError(error)) {
        const retry = await supabaseServer
          .from("schedule_items")
          .insert(baseRow)
          .select("*")
          .single();
        data = retry.data;
        error = retry.error;
      }
      if (!error && data) {
        return mapItem(data as ScheduleItemRow);
      }
      if (error) {
        throw new Error(error.message);
      }
    }

    const created = mapItem(row);
    SupabaseScheduleRepository.itemsMemory.push(created);
    return created;
  }

  async updateItem(input: UpdateScheduleItemInput): Promise<ScheduleItemDto> {
    const baseUpdates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (input.cohortId !== undefined) baseUpdates.cohort_id = input.cohortId;
    if (input.dateLabel !== undefined)
      baseUpdates.date_label = input.dateLabel.trim();
    if (input.startDate !== undefined) baseUpdates.start_date = input.startDate;
    if (input.endDate !== undefined) baseUpdates.end_date = input.endDate || null;
    if (input.title !== undefined) baseUpdates.title = input.title.trim();
    if (input.description !== undefined)
      baseUpdates.description = input.description?.trim() || null;
    if (input.highlight !== undefined) baseUpdates.highlight = input.highlight;
    if (input.statusOverride !== undefined)
      baseUpdates.status_override = input.statusOverride;
    if (input.sortOrder !== undefined) baseUpdates.sort_order = input.sortOrder;
    if (input.isActive !== undefined) baseUpdates.is_active = input.isActive;

    const updates: Record<string, unknown> = { ...baseUpdates };
    if (input.speaker !== undefined)
      updates.speaker = input.speaker?.trim() || null;
    if (input.timeLabel !== undefined)
      updates.time_label = input.timeLabel?.trim() || null;
    if (input.category !== undefined) updates.category = input.category;
    if (input.topics !== undefined) updates.topics = input.topics;

    if (publicEnv.isSupabaseConfigured) {
      let { data, error } = await supabaseServer
        .from("schedule_items")
        .update(updates)
        .eq("id", input.id)
        .select("*")
        .single();
      if (isMissingColumnError(error)) {
        const retry = await supabaseServer
          .from("schedule_items")
          .update(baseUpdates)
          .eq("id", input.id)
          .select("*")
          .single();
        data = retry.data;
        error = retry.error;
      }
      if (!error && data) {
        return mapItem(data as ScheduleItemRow);
      }
      if (error) {
        throw new Error(error.message);
      }
    }

    const idx = SupabaseScheduleRepository.itemsMemory.findIndex(
      (i) => i.id === input.id
    );
    if (idx === -1) throw new Error("Aula/marco não encontrado.");
    const current = SupabaseScheduleRepository.itemsMemory[idx];
    const next: ScheduleItemDto = {
      ...current,
      cohortId: input.cohortId ?? current.cohortId,
      dateLabel: input.dateLabel ?? current.dateLabel,
      startDate: input.startDate ?? current.startDate,
      endDate: input.endDate !== undefined ? input.endDate : current.endDate,
      title: input.title ?? current.title,
      description:
        input.description !== undefined
          ? input.description
          : current.description,
      speaker:
        input.speaker !== undefined ? input.speaker : current.speaker,
      timeLabel:
        input.timeLabel !== undefined ? input.timeLabel : current.timeLabel,
      category: input.category ?? current.category,
      topics: input.topics !== undefined ? input.topics : current.topics,
      highlight: input.highlight ?? current.highlight,
      statusOverride: input.statusOverride ?? current.statusOverride,
      sortOrder: input.sortOrder ?? current.sortOrder,
      isActive: input.isActive ?? current.isActive,
    };
    SupabaseScheduleRepository.itemsMemory[idx] = next;
    return next;
  }

  async deleteItem(id: string): Promise<void> {
    if (publicEnv.isSupabaseConfigured) {
      const { error } = await supabaseServer
        .from("schedule_items")
        .delete()
        .eq("id", id);
      if (error) {
        throw new Error(error.message);
      }
    }
    SupabaseScheduleRepository.itemsMemory =
      SupabaseScheduleRepository.itemsMemory.filter((i) => i.id !== id);
  }
}
