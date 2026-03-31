import { Role } from '@/app/core/auth/role';

export type UserStatus = 'ACTIVE' | 'INACTIVE';
export type UserAccessType = 'INVITE' | 'MAGIC_LINK';

export interface AvailableRole {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  isAssignable: boolean;
}

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: Date;
}

export interface CreateTenantUserDto {
  name: string;
  email: string;
  role: Role;
  accessType: UserAccessType;
}

export interface UpdateTenantUserDto {
  id: string;
  name?: string;
  role?: Role;
  status?: UserStatus;
}

export interface ListUsersParams {
  page?: number;
  pageSize?: number;
}

export type UserApi = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: string | Date;
};
