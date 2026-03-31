import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AUTH_PROVIDER } from '../../contracts/auth.tokens';
import { AuthProviderPort } from '../../contracts/auth-provider.port';
import {
  ALLOW_INACTIVE_TENANT_ACCESS,
  IS_PUBLIC_ROUTE,
} from '../../../../shared/constants/request.constants';
import { RequestWithUser } from '../../../../shared/types/request-with-user.type';
import { TENANT_ACCESS_RESOLVER } from '../../../subscriptions/contracts/subscriptions.tokens';
import { TenantAccessResolverContract } from '../../../subscriptions/contracts/tenant-access-resolver.contract';
import { TENANT_CONTEXT_RESOLVER } from '../../../tenants/contracts/tenants.tokens';
import { TenantContextResolverContract } from '../../../tenants/contracts/tenant-context-resolver.contract';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTH_PROVIDER)
    private readonly authProvider: AuthProviderPort,
    @Inject(TENANT_CONTEXT_RESOLVER)
    private readonly tenantContextResolver: TenantContextResolverContract,
    @Inject(TENANT_ACCESS_RESOLVER)
    private readonly tenantAccessResolver: TenantAccessResolverContract,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_ROUTE, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const allowInactiveTenantAccess =
      this.reflector.getAllAndOverride<boolean>(ALLOW_INACTIVE_TENANT_ACCESS, [
        context.getHandler(),
        context.getClass(),
      ]) ?? false;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException({
        code: 'MISSING_TOKEN',
        message: 'Token de acesso nao informado.',
      });
    }

    const token = authorization.slice('Bearer '.length);
    const authUser = await this.authProvider.verifyAccessToken(token);
    const tenantContext = await this.tenantContextResolver.resolveByUserId(authUser.sub);

    request.user = {
      ...authUser,
      tenantId: tenantContext.tenantId,
      tenantRole: tenantContext.tenantRole,
    };

    if (!allowInactiveTenantAccess) {
      await this.tenantAccessResolver.ensureTenantAccess(tenantContext.tenantId);
    }

    return true;
  }
}
