import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import {
  CreateTenantUserInput,
  CreateTenantUserResult,
  CreateUserProfileInput,
  UpdateTenantUserInput,
  UpdateUserProfileInput,
  UserProfile,
  TenantUserProfile,
} from './users.types';

export interface UsersManagementContract {
  createProfile(input: CreateUserProfileInput): Promise<UserProfile>;
  createTenantUser(
    currentUser: AuthenticatedUser,
    input: CreateTenantUserInput,
  ): Promise<CreateTenantUserResult>;
  updateTenantUser(
    currentUser: AuthenticatedUser,
    userId: string,
    input: UpdateTenantUserInput,
  ): Promise<TenantUserProfile>;
  updateProfile(userId: string, input: UpdateUserProfileInput): Promise<UserProfile>;
}
