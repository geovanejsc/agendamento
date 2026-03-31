import { IsIn } from 'class-validator';

const APPOINTMENT_STATUS_VALUES = [
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'CANCELED',
  'NO_SHOW',
] as const;

export class UpdateAppointmentStatusDto {
  @IsIn(APPOINTMENT_STATUS_VALUES)
  status!: (typeof APPOINTMENT_STATUS_VALUES)[number];
}
