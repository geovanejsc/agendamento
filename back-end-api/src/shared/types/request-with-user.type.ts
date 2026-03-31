import { Request } from 'express';
import { AuthenticatedUser } from '../../modules/auth/contracts/auth.types';

export type RequestWithUser = Request & {
  user: AuthenticatedUser;
};
