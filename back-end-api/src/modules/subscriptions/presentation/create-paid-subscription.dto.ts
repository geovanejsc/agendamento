import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreatePaidSubscriptionDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  planCode!: string;
}
