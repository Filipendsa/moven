export interface SchoolCohortDto {
  id: string;
  name: string;
  slug: string;
  enrollmentOpenDate: string;
  enrollmentCutoffDate: string;
  startDate: string;
  endDate: string | null;
  pixInstallmentDeadline: string;
  isActive: boolean;
  sortOrder: number;
}

export interface OpenCohortResolution {
  openCohort: SchoolCohortDto;
  isNextCohortWaitlist: boolean;
  primaryCohort: SchoolCohortDto;
}

export function resolveOpenSchoolCohort(
  cohorts: SchoolCohortDto[],
  todayIso: string
): OpenCohortResolution {
  const active = [...cohorts]
    .filter((c) => c.isActive)
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.startDate.localeCompare(b.startDate)
    );

  if (active.length === 0) {
    const fallback: SchoolCohortDto = {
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
    };
    return {
      openCohort: fallback,
      isNextCohortWaitlist: false,
      primaryCohort: fallback,
    };
  }

  const primaryCohort = active[0];
  const matchingOpen = active.find((c) => todayIso <= c.enrollmentCutoffDate);
  const openCohort = matchingOpen || active[active.length - 1];
  const isNextCohortWaitlist = openCohort.id !== primaryCohort.id;

  return {
    openCohort,
    isNextCohortWaitlist,
    primaryCohort,
  };
}
