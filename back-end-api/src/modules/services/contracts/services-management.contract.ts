import { PaginationInput, PaginatedResult } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import {
  CreateTenantServiceInput,
  ServiceRecord,
  UpdateTenantServiceInput,
} from './services.types';

export interface ServicesManagementContract {
  createTenantService(
    currentUser: AuthenticatedUser,
    input: CreateTenantServiceInput,
  ): Promise<ServiceRecord>;
  listTenantServices(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ServiceRecord>>;
  getTenantService(
    currentUser: AuthenticatedUser,
    serviceId: string,
  ): Promise<ServiceRecord>;
  updateTenantService(
    currentUser: AuthenticatedUser,
    serviceId: string,
    input: UpdateTenantServiceInput,
  ): Promise<ServiceRecord>;
}
