import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Response } from 'express';
import { CORRELATION_ID_HEADER } from '../constants/request.constants';
import { RequestContext } from '../types/request-context.type';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(request: RequestContext, response: Response, next: NextFunction): void {
    const incomingCorrelationId = request.header(CORRELATION_ID_HEADER);
    const correlationId =
      typeof incomingCorrelationId === 'string' && incomingCorrelationId.trim().length > 0
        ? incomingCorrelationId.trim()
        : randomUUID();

    request.correlationId = correlationId;
    request.requestStartedAt = Date.now();
    response.setHeader(CORRELATION_ID_HEADER, correlationId);

    next();
  }
}
