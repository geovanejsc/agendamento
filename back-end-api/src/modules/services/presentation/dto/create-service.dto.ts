import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

const SERVICE_STATUS_VALUES = ['ACTIVE', 'INACTIVE'] as const;

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationInMinutes!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  priceInCents!: number;

  @IsEnum(SERVICE_STATUS_VALUES)
  status!: 'ACTIVE' | 'INACTIVE';
}
