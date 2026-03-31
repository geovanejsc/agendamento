import { UserProfile, TenantUserProfile } from './users.types';

export function toUserProfileResponse(user: UserProfile) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function toCurrentUserResponse(user: UserProfile, role: string) {
  return {
    ...toUserProfileResponse(user),
    role,
  };
}

export function toTenantUserResponse(user: TenantUserProfile) {
  return {
    ...toUserProfileResponse(user),
    role: user.role,
  };
}
