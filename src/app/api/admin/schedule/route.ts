import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/shared/infrastructure/auth/adminGuard";
import { SupabaseScheduleRepository } from "@/modules/schedule/infrastructure/SupabaseScheduleRepository";
import {
  getBrazilTodayIso,
  resolveScheduleTimeline,
} from "@/modules/schedule/domain/entities/ScheduleItem";
import { resolveOpenSchoolCohort } from "@/modules/schedule/domain/entities/SchoolCohort";

const scheduleRepo = new SupabaseScheduleRepository();

export async function GET(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const cohortId = searchParams.get("cohortId") || undefined;

  try {

    const [cohorts, allItems] = await Promise.all([
      scheduleRepo.listCohorts(),
      scheduleRepo.listItems(cohortId),
    ]);

    const todayIso = getBrazilTodayIso();
    const cohortResolution = resolveOpenSchoolCohort(cohorts, todayIso);
    const targetCohortId = cohortId || cohorts[0]?.id;
    const filteredItems = targetCohortId
      ? allItems.filter((i) => i.cohortId === targetCohortId)
      : allItems;
    const timeline = resolveScheduleTimeline(filteredItems, todayIso);

    return NextResponse.json({
      todayIso,
      cohorts,
      openCohort: cohortResolution.openCohort,
      isNextCohortWaitlist: cohortResolution.isNextCohortWaitlist,
      items: filteredItems,
      summary: timeline.summary,
    });
  } catch (err: unknown) {
    console.error("API GET /api/admin/schedule error:", err);
    return NextResponse.json(
      { error: "Erro ao carregar cronograma administrativo." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body.target === "COHORT") {
      const cohort = await scheduleRepo.createCohort({
        name: body.name,
        slug: body.slug,
        enrollmentOpenDate: body.enrollmentOpenDate,
        enrollmentCutoffDate: body.enrollmentCutoffDate,
        startDate: body.startDate,
        endDate: body.endDate || null,
        pixInstallmentDeadline: body.pixInstallmentDeadline || "2027-06-10",
        isActive: body.isActive ?? true,
        sortOrder: body.sortOrder ?? 10,
      });
      return NextResponse.json({ cohort }, { status: 201 });
    }

    const item = await scheduleRepo.createItem({
      cohortId: body.cohortId,
      dateLabel: body.dateLabel,
      startDate: body.startDate,
      endDate: body.endDate || null,
      title: body.title,
      description: body.description || null,
      speaker: body.speaker || null,
      timeLabel: body.timeLabel !== undefined ? body.timeLabel : undefined,
      category: body.category || "CLASS",
      topics: Array.isArray(body.topics) ? body.topics : [],
      highlight: Boolean(body.highlight),
      statusOverride: body.statusOverride || "AUTO",
      sortOrder: body.sortOrder ?? 99,
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err: unknown) {
    console.error("API POST /api/admin/schedule error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao criar registro." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body.target === "COHORT") {
      if (!body.id) {
        return NextResponse.json({ error: "ID da turma é obrigatório." }, { status: 400 });
      }
      const cohort = await scheduleRepo.updateCohort({
        id: body.id,
        name: body.name,
        enrollmentOpenDate: body.enrollmentOpenDate,
        enrollmentCutoffDate: body.enrollmentCutoffDate,
        startDate: body.startDate,
        endDate: body.endDate,
        pixInstallmentDeadline: body.pixInstallmentDeadline,
        isActive: body.isActive,
        sortOrder: body.sortOrder,
      });
      return NextResponse.json({ cohort });
    }

    if (!body.id) {
      return NextResponse.json({ error: "ID da aula é obrigatório." }, { status: 400 });
    }
    const item = await scheduleRepo.updateItem({
      id: body.id,
      cohortId: body.cohortId,
      dateLabel: body.dateLabel,
      startDate: body.startDate,
      endDate: body.endDate,
      title: body.title,
      description: body.description,
      speaker: body.speaker,
      timeLabel: body.timeLabel,
      category: body.category,
      topics: Array.isArray(body.topics) ? body.topics : undefined,
      highlight: body.highlight,
      statusOverride: body.statusOverride,
      sortOrder: body.sortOrder,
      isActive: body.isActive,
    });
    return NextResponse.json({ item });
  } catch (err: unknown) {
    console.error("API PATCH /api/admin/schedule error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao atualizar registro." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    }
    await scheduleRepo.deleteItem(id);
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    console.error("API DELETE /api/admin/schedule error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao excluir aula." },
      { status: 400 }
    );
  }
}
