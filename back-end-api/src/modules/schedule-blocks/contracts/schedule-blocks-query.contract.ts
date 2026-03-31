import { ScheduleBlockOccurrence } from './schedule-blocks.types';

export interface ScheduleBlocksQueryContract {
  listOccurrencesForDate(
    tenantId: string,
    date: string,
    professionalId?: string,
  ): Promise<ScheduleBlockOccurrence[]>;
  hasConflictForRange(
    tenantId: string,
    professionalId: string,
    date: string,
    startTime: string,
    endTime: string,
  ): Promise<boolean>;
}
