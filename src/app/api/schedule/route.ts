import { NextResponse } from "next/server";
import { SupabaseScheduleRepository } from "@/modules/schedule/infrastructure/SupabaseScheduleRepository";
import { resolveOpenSchoolCohort } from "@/modules/schedule/domain/entities/SchoolCohort";
import {
  extractClassTopics,
  getBrazilTodayIso,
  resolveScheduleTimeline,
} from "@/modules/schedule/domain/entities/ScheduleItem";
import { PixInstallmentCalculator } from "@/modules/billing/domain/services/PixInstallmentCalculator";

const scheduleRepo = new SupabaseScheduleRepository();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedCohortId = searchParams.get("cohortId") || undefined;

    const cohorts = await scheduleRepo.listCohorts();
    const todayIso = getBrazilTodayIso();
    const cohortResolution = resolveOpenSchoolCohort(cohorts, todayIso);

    const activeCohorts = cohorts.filter((c) => c.isActive);
    const displayCohort =
      (requestedCohortId &&
        activeCohorts.find((c) => c.id === requestedCohortId)) ||
      cohortResolution.openCohort;

    const rawItems = await scheduleRepo.listItems(displayCohort.id);
    const timeline = resolveScheduleTimeline(rawItems, todayIso);
    const classTopics = extractClassTopics(rawItems);
    const pixSchedule = PixInstallmentCalculator.getSchedule(
      cohortResolution.openCohort.pixInstallmentDeadline,
      todayIso
    );

    return NextResponse.json({
      todayIso,
      cohorts: activeCohorts,
      displayCohort,
      openCohort: cohortResolution.openCohort,
      primaryCohort: cohortResolution.primaryCohort,
      isNextCohortWaitlist: cohortResolution.isNextCohortWaitlist,
      items: timeline.items,
      summary: timeline.summary,
      classTopics,
      pixSchedule,
    });
  } catch (err: unknown) {
    console.error("API GET /api/schedule error:", err);
    return NextResponse.json(
      { error: "Erro ao carregar cronograma e turmas." },
      { status: 500 }
    );
  }
}
