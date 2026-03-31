import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateTenantUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  role!: string;

  @IsString()
  accessType!: 'INVITE' | 'MAGIC_LINK';
}
