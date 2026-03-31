import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppError } from './api-error';

@Injectable({ providedIn: 'root' })
export class ErrorMapperService {
  map(error: unknown): AppError {
    if (error instanceof HttpErrorResponse) {
      return this.fromHttpError(error);
    }

    if (error instanceof Error) {
      return {
        code: 'UNKNOWN',
        message: error.message || 'Erro inesperado.',
        original: error,
      };
    }

    return {
      code: 'UNKNOWN',
      message: 'Erro inesperado.',
      original: error,
    };
  }

  private fromHttpError(error: HttpErrorResponse): AppError {
    const status = error.status;
    const payloadMessage = this.extractMessage(error.error);
    const payloadCode = this.extractCode(error.error);

    if (status === 0) {
      return {
        code: 'NETWORK',
        message: payloadMessage ?? 'Falha de rede. Verifique sua conexão.',
        status,
        details: error.error,
        original: error,
      };
    }

    if (status === 400) {
      return this.make(payloadCode ?? 'BAD_REQUEST', payloadMessage ?? 'Requisição inválida.', status, error);
    }

    if (status === 401) {
      return this.make(
        payloadCode ?? 'UNAUTHORIZED',
        payloadMessage ?? 'Sessão expirada. Faça login novamente.',
        status,
        error,
      );
    }

    if (status === 403) {
      return this.make(
        payloadCode ?? 'FORBIDDEN',
        payloadMessage ?? 'Você não tem permissão para esta ação.',
        status,
        error,
      );
    }

    if (status === 404) {
      return this.make(payloadCode ?? 'NOT_FOUND', payloadMessage ?? 'Recurso não encontrado.', status, error);
    }

    if (status === 409) {
      return this.make(payloadCode ?? 'CONFLICT', payloadMessage ?? 'Conflito de dados.', status, error);
    }

    if (status === 422) {
      return this.make(payloadCode ?? 'VALIDATION', payloadMessage ?? 'Dados inválidos.', status, error);
    }

    if (status >= 500) {
      return this.make(payloadCode ?? 'SERVER', payloadMessage ?? 'Erro interno do servidor.', status, error);
    }

    return this.make(payloadCode ?? 'UNKNOWN', payloadMessage ?? 'Erro inesperado.', status, error);
  }

  private make(code: string, message: string, status: number, error: HttpErrorResponse): AppError {
    return {
      code: this.normalizeCode(code),
      message,
      status,
      details: error.error,
      original: error,
    };
  }

  private extractMessage(payload: unknown): string | null {
    if (!payload) return null;
    if (typeof payload === 'string') return payload;

    if (typeof payload === 'object') {
      const anyPayload = payload as Record<string, unknown>;
      const maybeMessage = anyPayload['message'];
      if (typeof maybeMessage === 'string' && maybeMessage.trim()) return maybeMessage;

      const nestedError = anyPayload['error'];
      if (nestedError && typeof nestedError === 'object') {
        const nestedMessage = (nestedError as Record<string, unknown>)['message'];
        if (typeof nestedMessage === 'string' && nestedMessage.trim()) return nestedMessage;
      }
    }

    return null;
  }

  private extractCode(payload: unknown): string | null {
    if (!payload || typeof payload !== 'object') return null;

    const anyPayload = payload as Record<string, unknown>;
    const directCode = anyPayload['code'];
    if (typeof directCode === 'string' && directCode.trim()) return directCode;

    const nestedError = anyPayload['error'];
    if (nestedError && typeof nestedError === 'object') {
      const nestedCode = (nestedError as Record<string, unknown>)['code'];
      if (typeof nestedCode === 'string' && nestedCode.trim()) return nestedCode;
    }

    return null;
  }

  private normalizeCode(code: string): AppError['code'] {
    if (code === 'NETWORK') return 'NETWORK';
    if (code === 'BAD_REQUEST') return 'BAD_REQUEST';
    if (code === 'UNAUTHORIZED') return 'UNAUTHORIZED';
    if (code === 'FORBIDDEN') return 'FORBIDDEN';
    if (code === 'NOT_FOUND') return 'NOT_FOUND';
    if (code === 'CONFLICT') return 'CONFLICT';
    if (code === 'VALIDATION') return 'VALIDATION';
    if (code === 'SERVER') return 'SERVER';
    return 'UNKNOWN';
  }
}
