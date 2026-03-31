import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class UpdateAppointmentDto {
  @IsString()
  @IsNotEmpty()
  customerId!: string;

  @IsString()
  @IsNotEmpty()
  serviceId!: string;

  @IsString()
  @IsNotEmpty()
  professionalId!: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  appointmentDate!: string;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  startTime!: string;
}
