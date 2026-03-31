import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiClientService, ApiListPayload, ListResult } from '@/app/core/http/api-client.service';
import { EntityMapper, toListResult } from '@/app/core/http/entity-mapper';
import { AvailableRole, CreateTenantUserDto, ListUsersParams, UpdateTenantUserDto, UserApi, UserEntity } from './users.model';

@Injectable({ providedIn: 'root' })
export class UsersService implements EntityMapper<UserApi, UserEntity> {
    private readonly api = inject(ApiClientService);

    list(params: ListUsersParams = {}): Observable<ListResult<UserEntity>> {
        return this.api
            .get<ApiListPayload<UserApi>>('/users', {
                params: this.buildListParams(params)
            })
            .pipe(map((response) => toListResult(response, (user) => this.toEntity(user))));
    }

    listRoles(): Observable<AvailableRole[]> {
        return this.api.get<AvailableRole[]>('/users/roles');
    }

    getById(id: string): Observable<UserEntity> {
        return this.api.get<UserApi>(`/users/${id}`).pipe(map((user) => this.toEntity(user)));
    }

    create(dto: CreateTenantUserDto): Observable<{ message: string; user: UserEntity; role: string; accessType: string }> {
        return this.api.post<any, CreateTenantUserDto>('/users', dto).pipe(
          map((response) => ({
            message: response.message,
            user: this.toEntity(response.user),
            role: response.role,
            accessType: response.accessType,
          }))
        );
    }

    update(dto: UpdateTenantUserDto): Observable<UserEntity> {
        return this.api.patch<UserApi, Omit<UpdateTenantUserDto, 'id'>>(`/users/${dto.id}`, {
          name: dto.name,
          role: dto.role,
          status: dto.status,
        }).pipe(map((user) => this.toEntity(user)));
    }

    toEntity(user: UserApi): UserEntity {
        return {
            ...user,
            createdAt: user.createdAt instanceof Date ? user.createdAt : new Date(user.createdAt)
        };
    }

    private buildListParams(params: ListUsersParams): Record<string, number> {
        return {
            page: params.page ?? 1,
            pageSize: params.pageSize ?? 10
        };
    }
}
