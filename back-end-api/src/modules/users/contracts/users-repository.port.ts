import {
  AvailableRole,
  CreateUserProfileInput,
  TenantUserProfile,
  UpdateTenantUserInput,
  UpdateUserProfileInput,
  UserProfile,
} from './users.types';
import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';

export interface UsersRepositoryPort {
  create(input: CreateUserProfileInput): Promise<UserProfile>;
  findById(id: string): Promise<UserProfile | null>;
  findByEmail(email: string): Promise<UserProfile | null>;
  findRoleByCode(code: string): Promise<AvailableRole | null>;
  listAssignableRoles(): Promise<AvailableRole[]>;
  findByIdAndTenantId(userId: string, tenantId: string): Promise<TenantUserProfile | null>;
  findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<TenantUserProfile>>;
  updateById(id: string, input: UpdateUserProfileInput): Promise<UserProfile>;
  updateTenantUserById(
    tenantId: string,
    userId: string,
    input: UpdateTenantUserInput,
  ): Promise<TenantUserProfile>;
}
