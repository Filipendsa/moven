import { SchoolCohortDto } from "../entities/SchoolCohort";
import { ScheduleItemCategory, ScheduleItemDto } from "../entities/ScheduleItem";

export interface CreateCohortInput {
  name: string;
  slug?: string;
  enrollmentOpenDate: string;
  enrollmentCutoffDate: string;
  startDate: string;
  endDate?: string | null;
  pixInstallmentDeadline?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateCohortInput extends Partial<CreateCohortInput> {
  id: string;
}

export interface CreateScheduleItemInput {
  cohortId: string;
  dateLabel: string;
  startDate: string;
  endDate?: string | null;
  title: string;
  description?: string | null;
  speaker?: string | null;
  timeLabel?: string | null;
  category?: ScheduleItemCategory;
  topics?: string[];
  highlight?: boolean;
  statusOverride?: ScheduleItemDto["statusOverride"];
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateScheduleItemInput extends Partial<CreateScheduleItemInput> {
  id: string;
}

export interface IScheduleRepository {
  listCohorts(): Promise<SchoolCohortDto[]>;
  createCohort(input: CreateCohortInput): Promise<SchoolCohortDto>;
  updateCohort(input: UpdateCohortInput): Promise<SchoolCohortDto>;
  listItems(cohortId?: string): Promise<ScheduleItemDto[]>;
  createItem(input: CreateScheduleItemInput): Promise<ScheduleItemDto>;
  updateItem(input: UpdateScheduleItemInput): Promise<ScheduleItemDto>;
  deleteItem(id: string): Promise<void>;
}
