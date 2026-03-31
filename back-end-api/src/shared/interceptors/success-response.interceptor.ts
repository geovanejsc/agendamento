import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RequestContext } from '../types/request-context.type';

type SuccessEnvelope<T> = {
  ok: true;
  data: T | null;
  correlationId?: string;
};

@Injectable()
export class SuccessResponseInterceptor<T>
  implements NestInterceptor<T, SuccessEnvelope<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<SuccessEnvelope<T>> {
    const request = context.switchToHttp().getRequest<RequestContext>();

    return next.handle().pipe(
      map((data) => ({
        ok: true,
        data: data ?? null,
        correlationId: request.correlationId,
      })),
    );
  }
}
