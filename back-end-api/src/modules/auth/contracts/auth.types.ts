export type RegisterAuthUserInput = {
  email: string;
  name: string;
};

export type AuthUser = {
  authUserId: string;
  email: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
};

export type AuthTokenPayload = {
  sub: string;
  email: string;
};

export type AuthenticatedUser = AuthTokenPayload & {
  tenantId: string;
  tenantRole: string;
};
