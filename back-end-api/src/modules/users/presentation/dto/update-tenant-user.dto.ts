import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateTenantUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  status?: 'ACTIVE' | 'INACTIVE';

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  role?: string;
}
