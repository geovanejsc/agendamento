import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterTenantDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @Transform(({ value }) => String(value).replace(/\D/g, ''))
  @IsString()
  @MinLength(11)
  @MaxLength(14)
  document!: string;

  @IsIn(['CPF', 'CNPJ'])
  documentType!: 'CPF' | 'CNPJ';

  @Transform(({ value }) => String(value).replace(/\D/g, ''))
  @IsString()
  @MinLength(10)
  @MaxLength(11)
  phone!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}
