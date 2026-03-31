import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RequestContext } from '../types/request-context.type';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<RequestContext>();
    const response = httpContext.getResponse<Response>();

    return next.handle().pipe(
      tap(() => {
        const durationInMs = this.getDurationInMs(request.requestStartedAt);
        const correlationId = request.correlationId ?? 'unknown';

        this.logger.log(
          `${request.method} ${request.url} -> ${response.statusCode} ${durationInMs}ms [${correlationId}]`,
        );
      }),
    );
  }

  private getDurationInMs(requestStartedAt?: number): number {
    if (!requestStartedAt) {
      return 0;
    }

    return Date.now() - requestStartedAt;
  }
}
