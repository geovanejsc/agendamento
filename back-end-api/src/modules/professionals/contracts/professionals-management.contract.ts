import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import {
  CreateProfessionalInput,
  ProfessionalRecord,
  UpdateProfessionalInput,
} from './professionals.types';

export interface ProfessionalsManagementContract {
  createProfessional(
    currentUser: AuthenticatedUser,
    input: CreateProfessionalInput,
  ): Promise<ProfessionalRecord>;
  listProfessionals(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ProfessionalRecord>>;
  getProfessional(
    currentUser: AuthenticatedUser,
    professionalId: string,
  ): Promise<ProfessionalRecord>;
  updateProfessional(
    currentUser: AuthenticatedUser,
    professionalId: string,
    input: UpdateProfessionalInput,
  ): Promise<ProfessionalRecord>;
}
