import { PaginationInput, PaginatedResult } from '../../../shared/types/pagination.types';
import {
  CreateScheduleBlockInput,
  ScheduleBlockOccurrence,
  ScheduleBlockRecord,
  UpdateScheduleBlockInput,
} from './schedule-blocks.types';

export interface ScheduleBlocksRepositoryPort {
  create(tenantId: string, input: CreateScheduleBlockInput): Promise<ScheduleBlockRecord>;
  findByIdAndTenantId(blockId: string, tenantId: string): Promise<ScheduleBlockRecord | null>;
  findManyActiveOrFutureByTenantId(
    tenantId: string,
    referenceDate: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ScheduleBlockRecord>>;
  updateByIdAndTenantId(
    blockId: string,
    tenantId: string,
    input: UpdateScheduleBlockInput,
  ): Promise<ScheduleBlockRecord>;
  deleteByIdAndTenantId(blockId: string, tenantId: string): Promise<void>;
  listApplicableForDate(
    tenantId: string,
    date: string,
    professionalId?: string,
  ): Promise<ScheduleBlockRecord[]>;
  listProfessionalIdsForBlock(blockId: string): Promise<string[]>;
}
