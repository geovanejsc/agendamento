import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

const SERVICE_STATUS_VALUES = ['ACTIVE', 'INACTIVE'] as const;

export class UpdateServiceDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationInMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  priceInCents?: number;

  @IsOptional()
  @IsEnum(SERVICE_STATUS_VALUES)
  status?: 'ACTIVE' | 'INACTIVE';
}
