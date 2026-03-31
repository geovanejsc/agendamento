import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ErrorMapperService } from './error-mapper.service';
import { ToastService } from './toast.service';


export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const mapper = inject(ErrorMapperService);
    const toast = inject(ToastService);

    return next(req).pipe(
        catchError((error) => {
            const mapped = mapper.map(error);

            if (!req.context.get(SKIP_ERROR_TOAST)) {
                toast.fromAppError(mapped);
            }

            return throwError(() => mapped);
        })
    );
};
