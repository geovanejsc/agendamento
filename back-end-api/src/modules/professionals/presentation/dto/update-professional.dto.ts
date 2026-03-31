import { IsArray, IsIn, IsOptional, IsString, MaxLength, Matches } from 'class-validator';

const PROFESSIONAL_STATUS_VALUES = ['ACTIVE', 'INACTIVE'] as const;
const WEEKDAY_VALUES = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const;

export class UpdateProfessionalDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  serviceIds?: string[];

  @IsOptional()
  @IsArray()
  @IsIn(WEEKDAY_VALUES, { each: true })
  workDays?: (typeof WEEKDAY_VALUES)[number][];

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  workStartTime?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  workEndTime?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  breakStartTime?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  breakEndTime?: string | null;

  @IsOptional()
  @IsIn(PROFESSIONAL_STATUS_VALUES)
  status?: (typeof PROFESSIONAL_STATUS_VALUES)[number];
}
