export type PaginationInput = {
  page?: number;
  pageSize?: number;
};

export type PaginationMeta = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type PaginatedResult<T> = {
  items: T[];
  meta: PaginationMeta;
  total: number;
  page: number;
  pageSize: number;
};

export function normalizePagination(input?: PaginationInput): Required<PaginationInput> & { skip: number } {
  const page = Math.max(1, input?.page ?? 1);
  const pageSize = Math.max(1, Math.min(100, input?.pageSize ?? 10));

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
  };
}

export function toPaginatedResult<T>(
  items: T[],
  totalItems: number,
  input?: PaginationInput,
): PaginatedResult<T> {
  const { page, pageSize } = normalizePagination(input);
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(pageSize, 1)));

  return {
    items,
    meta: {
      page,
      pageSize,
      totalItems,
      totalPages,
    },
    total: totalItems,
    page,
    pageSize,
  };
}
