export type AppErrorCode =
    | 'NETWORK'
    | 'BAD_REQUEST'
    | 'UNAUTHORIZED'
    | 'FORBIDDEN'
    | 'NOT_FOUND'
    | 'CONFLICT'
    | 'VALIDATION'
    | 'SERVER'
    | 'UNKNOWN';

export interface AppError {
    code: AppErrorCode;
    message: string;
    status?: number;
    details?: unknown;
    original?: unknown;
}
