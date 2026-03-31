import { ApiListPayload, ListResult } from './api-client.service';

export interface EntityMapper<TApi, TEntity = TApi> {
    toEntity(data: TApi): TEntity;
}

export function toListResult<TApi>(response: ApiListPayload<TApi>): ListResult<TApi>;

export function toListResult<TApi, TEntity>(
    response: ApiListPayload<TApi>,
    mapItem: (item: TApi) => TEntity
): ListResult<TEntity>;

export function toListResult<TApi, TEntity>(
    response: ApiListPayload<TApi>,
    mapItem?: (item: TApi) => TEntity
): ListResult<TApi | TEntity> {
    const items = mapItem
        ? (response.items ?? []).map((item) => mapItem(item))
        : (response.items ?? []);
    const page = response.meta?.page ?? response.page ?? 1;
    const pageSize = response.meta?.pageSize ?? response.pageSize ?? Math.max(items.length, 1);
    const totalItems = response.meta?.totalItems ?? response.total ?? items.length;
    const totalPages = response.meta?.totalPages ?? Math.max(1, Math.ceil(totalItems / Math.max(pageSize, 1)));

    return {
        items,
        meta: {
            page,
            pageSize,
            totalItems,
            totalPages
        },
        total: response.total ?? totalItems,
        page: response.page ?? page,
        pageSize: response.pageSize ?? pageSize
    };
}
