import {
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

const SCHEDULE_BLOCK_TYPE_VALUES = [
  'VACATION',
  'DAY_OFF',
  'TRAINING',
  'LUNCH',
  'MEETING',
] as const;

const WEEKDAY_VALUES = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const;

export class CreateScheduleBlockDto {
  @IsArray()
  @IsString({ each: true })
  professionalIds!: string[];

  @IsBoolean()
  appliesToAllProfessionals!: boolean;

  @IsIn(SCHEDULE_BLOCK_TYPE_VALUES)
  blockType!: (typeof SCHEDULE_BLOCK_TYPE_VALUES)[number];

  @IsBoolean()
  isRecurringWeekly!: boolean;

  @IsArray()
  @IsIn(WEEKDAY_VALUES, { each: true })
  recurrenceDays!: (typeof WEEKDAY_VALUES)[number][];

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  startDate!: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  endDate?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  startTime?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  endTime?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string | null;
}
