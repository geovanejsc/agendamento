import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '@/app/environments/environment';
import { SKIP_ERROR_TOAST } from './error.interceptor';
import { SKIP_LOADING } from './loading.interceptor';

export interface ApiRequestOptions {
    headers?: HttpHeaders | Record<string, string | string[]>;
    params?: HttpParams | Record<string, string | number | boolean>;
    context?: HttpContext;
    skipErrorToast?: boolean;
    skipLoading?: boolean;
}

export interface ApiEnvelope<T> {
    ok: boolean;
    data: T;
    correlationId?: string;
}


export type ApiListMeta = {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
};
export type ApiListPayload<T> = {
    items: T[];
    meta?: Partial<ApiListMeta>;
    total?: number;
    page?: number;
    pageSize?: number;
};

export type ListResult<T> = {
    items: T[];
    meta: ApiListMeta;
    total: number;
    page: number;
    pageSize: number;
};

@Injectable({ providedIn: 'root' })
export class ApiClientService {
    private readonly http = inject(HttpClient);

    get<T>(path: string, options?: ApiRequestOptions): Observable<T> {
        return this.http
            .get<T | ApiEnvelope<T>>(this.toUrl(path), this.buildOptions(options))
            .pipe(map((response) => this.unwrapResponse(response)));
    }

    post<TResponse, TBody = unknown>(path: string, body?: TBody, options?: ApiRequestOptions): Observable<TResponse> {
        return this.http
            .post<TResponse | ApiEnvelope<TResponse>>(this.toUrl(path), body, this.buildOptions(options))
            .pipe(map((response) => this.unwrapResponse(response)));
    }

    put<TResponse, TBody = unknown>(path: string, body?: TBody, options?: ApiRequestOptions): Observable<TResponse> {
        return this.http
            .put<TResponse | ApiEnvelope<TResponse>>(this.toUrl(path), body, this.buildOptions(options))
            .pipe(map((response) => this.unwrapResponse(response)));
    }

    patch<TResponse, TBody = unknown>(path: string, body?: TBody, options?: ApiRequestOptions): Observable<TResponse> {
        return this.http
            .patch<TResponse | ApiEnvelope<TResponse>>(this.toUrl(path), body, this.buildOptions(options))
            .pipe(map((response) => this.unwrapResponse(response)));
    }

    delete<T>(path: string, options?: ApiRequestOptions): Observable<T> {
        return this.http
            .delete<T | ApiEnvelope<T>>(this.toUrl(path), this.buildOptions(options))
            .pipe(map((response) => this.unwrapResponse(response)));
    }

    private toUrl(path: string): string {
        if (/^https?:\/\//.test(path)) return path;
        const normalized = path.startsWith('/') ? path : `/${path}`;
        return `${environment.apiBase}${normalized}`;
    }

    private buildOptions(options?: ApiRequestOptions) {
        const baseContext = options?.context ?? new HttpContext();
        const withToast = options?.skipErrorToast ? baseContext.set(SKIP_ERROR_TOAST, true) : baseContext;
        const context = options?.skipLoading ? withToast.set(SKIP_LOADING, true) : withToast;

        return {
            headers: options?.headers,
            params: options?.params,
            context
        };
    }

    private unwrapResponse<T>(response: T | ApiEnvelope<T>): T {
        if (this.isApiEnvelope(response)) {
            return response.data;
        }
        return response;
    }

    private isApiEnvelope<T>(response: T | ApiEnvelope<T>): response is ApiEnvelope<T> {
        if (!response || typeof response !== 'object') return false;
        return 'ok' in response && 'data' in response;
    }
}
