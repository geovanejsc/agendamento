import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { normalizePagination, PaginatedResult, PaginationInput, toPaginatedResult } from '../../../shared/types/pagination.types';
import { UsersRepositoryPort } from '../contracts/users-repository.port';
import {
  AvailableRole,
  CreateUserProfileInput,
  TenantUserProfile,
  UpdateTenantUserInput,
  UpdateUserProfileInput,
  UserProfile,
} from '../contracts/users.types';

@Injectable()
export class PrismaUsersRepository implements UsersRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  create(input: CreateUserProfileInput): Promise<UserProfile> {
    return (this.prismaService as any).user.create({
      data: {
        id: input.id,
        email: input.email,
        name: input.name,
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
      },
    });
  }

  findById(id: string): Promise<UserProfile | null> {
    return (this.prismaService as any).user.findUnique({
      where: { id },
    });
  }

  findByEmail(email: string): Promise<UserProfile | null> {
    return (this.prismaService as any).user.findUnique({
      where: { email },
    });
  }

  findRoleByCode(code: string): Promise<AvailableRole | null> {
    return (this.prismaService as any).role.findUnique({
      where: { code },
    });
  }

  listAssignableRoles(): Promise<AvailableRole[]> {
    return (this.prismaService as any).role.findMany({
      where: { isAssignable: true },
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
    });
  }

  async findByIdAndTenantId(
    userId: string,
    tenantId: string,
  ): Promise<TenantUserProfile | null> {
    const membership = await (this.prismaService as any).tenantMembership.findUnique({
      where: {
        tenantId_userId: {
          tenantId,
          userId,
        },
      },
      include: {
        user: true,
        role: true,
      },
    });

    if (!membership) {
      return null;
    }

    return {
      ...(membership.user as any),
      role: membership.roleCode,
    };
  }

  async findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<TenantUserProfile>> {
    const { skip, pageSize } = normalizePagination(pagination);

    const [totalItems, memberships] = await (this.prismaService as any).$transaction([
      (this.prismaService as any).tenantMembership.count({
        where: { tenantId },
      }),
      (this.prismaService as any).tenantMembership.findMany({
        where: { tenantId },
        include: {
          user: true,
          role: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
        skip,
        take: pageSize,
      }),
    ]);

    const items = memberships.map((membership: any) => ({
      ...(membership.user as any),
      role: membership.roleCode,
    }));

    return toPaginatedResult(items, totalItems, pagination);
  }

  updateById(
    id: string,
    input: UpdateUserProfileInput,
  ): Promise<UserProfile> {
    return (this.prismaService as any).user.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
    });
  }

  async updateTenantUserById(
    tenantId: string,
    userId: string,
    input: UpdateTenantUserInput,
  ): Promise<TenantUserProfile> {
    await (this.prismaService as any).$transaction(async (tx: any) => {
      if (input.name !== undefined || input.status !== undefined) {
        await tx.user.update({
          where: { id: userId },
          data: {
            ...(input.name !== undefined ? { name: input.name } : {}),
            ...(input.status !== undefined ? { status: input.status } : {}),
          },
        });
      }

      if (input.role !== undefined) {
        await tx.tenantMembership.update({
          where: {
            tenantId_userId: {
              tenantId,
              userId,
            },
          },
          data: {
            roleCode: input.role,
          },
        });
      }
    });

    const updatedUser = await this.findByIdAndTenantId(userId, tenantId);

    if (!updatedUser) {
      throw new Error('Updated tenant user not found');
    }

    return updatedUser;
  }
}
