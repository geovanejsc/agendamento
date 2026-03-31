import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import { AvailableRole, UserProfile, TenantUserProfile } from './users.types';

export interface UsersQueryService {
  findById(id: string): Promise<UserProfile>;
  findByEmail(email: string): Promise<UserProfile | null>;
  listAvailableRoles(currentUser: AuthenticatedUser): Promise<AvailableRole[]>;
  getTenantUser(
    currentUser: AuthenticatedUser,
    userId: string,
  ): Promise<TenantUserProfile>;
  listTenantUsers(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<TenantUserProfile>>;
}
