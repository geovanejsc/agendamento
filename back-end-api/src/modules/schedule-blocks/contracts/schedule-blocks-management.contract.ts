import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import {
  CreateScheduleBlockInput,
  ScheduleBlockRecord,
  UpdateScheduleBlockInput,
} from './schedule-blocks.types';

export interface ScheduleBlocksManagementContract {
  listScheduleBlocks(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ScheduleBlockRecord>>;
  createScheduleBlock(
    currentUser: AuthenticatedUser,
    input: CreateScheduleBlockInput,
  ): Promise<ScheduleBlockRecord>;
  updateScheduleBlock(
    currentUser: AuthenticatedUser,
    blockId: string,
    input: UpdateScheduleBlockInput,
  ): Promise<ScheduleBlockRecord>;
  deleteScheduleBlock(currentUser: AuthenticatedUser, blockId: string): Promise<void>;
}
