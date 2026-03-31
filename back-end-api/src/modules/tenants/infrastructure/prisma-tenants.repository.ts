import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { TenantsRepositoryPort } from '../contracts/tenants-repository.port';
import {
  CreateTenantInput,
  CreateTenantMembershipInput,
  RoleDefinition,
  TenantMembership,
  TenantProfile,
  TenantWithMembership,
  UpdateTenantProfileInput,
} from '../contracts/tenants.types';

@Injectable()
export class PrismaTenantsRepository implements TenantsRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  createTenant(input: CreateTenantInput): Promise<TenantProfile> {
    return (this.prismaService as any).tenant.create({
      data: {
        name: input.name,
        document: input.document,
        documentType: input.documentType,
        phone: input.phone,
      },
    });
  }

  findById(id: string): Promise<TenantProfile | null> {
    return (this.prismaService as any).tenant.findUnique({
      where: { id },
    });
  }

  findByDocument(document: string): Promise<TenantProfile | null> {
    return (this.prismaService as any).tenant.findUnique({
      where: { document },
    });
  }

  async createMembership(input: CreateTenantMembershipInput): Promise<TenantMembership> {
    const membership = await (this.prismaService as any).tenantMembership.create({
      data: {
        tenantId: input.tenantId,
        userId: input.userId,
        roleCode: input.role ?? 'ADMIN',
      },
      include: {
        role: true,
      },
    });

    return {
      id: membership.id,
      tenantId: membership.tenantId,
      userId: membership.userId,
      role: membership.roleCode,
      createdAt: membership.createdAt,
      updatedAt: membership.updatedAt,
    };
  }

  async findPrimaryTenantByUserId(userId: string): Promise<TenantWithMembership | null> {
    const membership = await (this.prismaService as any).tenantMembership.findFirst({
      where: { userId },
      include: { tenant: true, role: true },
      orderBy: { createdAt: 'asc' },
    });

    if (!membership) {
      return null;
    }

    return {
      tenant: membership.tenant,
      membership: {
        id: membership.id,
        tenantId: membership.tenantId,
        userId: membership.userId,
        role: membership.roleCode,
        createdAt: membership.createdAt,
        updatedAt: membership.updatedAt,
      },
    };
  }

  listAssignableRoles(): Promise<RoleDefinition[]> {
    return (this.prismaService as any).role.findMany({
      where: { isAssignable: true },
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
    });
  }

  findRoleByCode(code: string): Promise<RoleDefinition | null> {
    return (this.prismaService as any).role.findUnique({
      where: { code },
    });
  }

  updateTenantById(
    id: string,
    input: UpdateTenantProfileInput,
  ): Promise<TenantProfile> {
    return (this.prismaService as any).tenant.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        ...(input.city !== undefined ? { city: input.city } : {}),
        ...(input.state !== undefined ? { state: input.state } : {}),
        ...(input.zipcode !== undefined ? { zipcode: input.zipcode } : {}),
        ...(input.country !== undefined ? { country: input.country } : {}),
      },
    });
  }
}
