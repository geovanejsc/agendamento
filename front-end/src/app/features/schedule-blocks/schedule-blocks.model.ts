import { Weekday, WEEKDAY_OPTIONS } from '@/app/features/professionals/professionals.model';

export type ScheduleBlockType =
  | 'VACATION'
  | 'DAY_OFF'
  | 'TRAINING'
  | 'LUNCH'
  | 'MEETING';

export interface ScheduleBlockEntity {
  id: string;
  blockType: ScheduleBlockType;
  appliesToAllProfessionals: boolean;
  isRecurringWeekly: boolean;
  recurrenceDays: Weekday[];
  startDate: string;
  endDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  reason?: string | null;
  professionals: {
    id: string;
    name: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateScheduleBlockDto {
  professionalIds: string[];
  appliesToAllProfessionals: boolean;
  blockType: ScheduleBlockType;
  isRecurringWeekly: boolean;
  recurrenceDays: Weekday[];
  startDate: string;
  endDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  reason?: string | null;
}

export interface UpdateScheduleBlockDto extends CreateScheduleBlockDto {
  id: string;
}

export interface ActiveProfessionalOption {
  id: string;
  name: string;
}

export interface ListScheduleBlocksParams {
  page?: number;
  pageSize?: number;
}

export type ScheduleBlockApi = Omit<ScheduleBlockEntity, 'createdAt' | 'updatedAt'> & {
  createdAt: string | Date;
  updatedAt: string | Date;
};

export const SCHEDULE_BLOCK_TYPE_OPTIONS: { label: string; value: ScheduleBlockType }[] = [
  { label: 'Férias', value: 'VACATION' },
  { label: 'Folga', value: 'DAY_OFF' },
  { label: 'Treinamento', value: 'TRAINING' },
  { label: 'Almoço', value: 'LUNCH' },
  { label: 'Reunião', value: 'MEETING' },
];

export const SCHEDULE_BLOCK_WEEKDAY_OPTIONS = WEEKDAY_OPTIONS;
