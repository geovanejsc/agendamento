import { PaginatedResult } from '../../../shared/types/pagination.types';
import { Weekday } from '../../professionals/contracts/professionals.types';

export type ScheduleBlockType =
  | 'VACATION'
  | 'DAY_OFF'
  | 'TRAINING'
  | 'LUNCH'
  | 'MEETING';

export type ScheduleBlockRecord = {
  id: string;
  tenantId: string;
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
};

export type CreateScheduleBlockInput = {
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
};

export type UpdateScheduleBlockInput = CreateScheduleBlockInput;

export type ScheduleBlockOccurrence = {
  id: string;
  blockType: ScheduleBlockType;
  reason?: string | null;
  professionalId: string;
  date: string;
  startTime: string;
  endTime: string;
  appliesToAllProfessionals: boolean;
};

export type ScheduleBlocksList = PaginatedResult<ScheduleBlockRecord>;
