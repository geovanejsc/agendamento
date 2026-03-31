import { UserStatus } from '@prisma/client';

export type UserAccessType = 'INVITE' | 'MAGIC_LINK';

export type AvailableRole = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  isAssignable: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type UserProfile = {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type TenantUserProfile = UserProfile & {
  role: string;
};

export type CreateUserProfileInput = {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
};

export type CreateTenantUserInput = {
  name: string;
  email: string;
  role: string;
  accessType: UserAccessType;
};

export type CreateTenantUserResult = {
  message: string;
  user: UserProfile;
  membershipRole: string;
  accessType: UserAccessType;
};

export type UpdateTenantUserInput = {
  name?: string;
  status?: UserStatus;
  role?: string;
};

export type UpdateUserProfileInput = {
  name?: string;
  phone?: string;
  status?: UserStatus;
};
