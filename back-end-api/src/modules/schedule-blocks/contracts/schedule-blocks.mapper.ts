import { ScheduleBlockOccurrence, ScheduleBlockRecord } from './schedule-blocks.types';

export function toScheduleBlockResponse(block: ScheduleBlockRecord) {
  return block;
}

export function toScheduleBlockOccurrenceResponse(occurrence: ScheduleBlockOccurrence) {
  return occurrence;
}
