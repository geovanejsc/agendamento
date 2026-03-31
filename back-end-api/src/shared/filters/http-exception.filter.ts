import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { RequestContext } from '../types/request-context.type';

type ErrorBody = {
  code?: string;
  message?: string | string[];
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<RequestContext>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload = isHttpException
      ? (exception.getResponse() as string | ErrorBody)
      : null;

    const code =
      typeof payload === 'object' && payload?.code
        ? payload.code
        : status === HttpStatus.UNAUTHORIZED
          ? 'UNAUTHORIZED'
          : status === HttpStatus.FORBIDDEN
            ? 'FORBIDDEN'
            : status === HttpStatus.BAD_REQUEST
              ? 'BAD_REQUEST'
              : 'INTERNAL_SERVER_ERROR';

    const rawMessage =
      typeof payload === 'string'
        ? payload
        : payload?.message ?? 'Erro interno do servidor.';

    const message = Array.isArray(rawMessage) ? rawMessage.join(', ') : rawMessage;
    const correlationId = request.correlationId;
    const durationInMs = request.requestStartedAt
      ? Date.now() - request.requestStartedAt
      : 0;

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} -> ${status} ${durationInMs}ms [${correlationId ?? 'unknown'}]`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else if (status >= 400) {
      this.logger.warn(
        `${request.method} ${request.url} -> ${status} (${code}) ${durationInMs}ms [${correlationId ?? 'unknown'}]`,
      );
    }

    response.status(status).json({
      ok: false,
      error: {
        code,
        message,
      },
      correlationId,
    });
  }
}
