import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from './loading.service';

export const SKIP_LOADING = new HttpContextToken<boolean>(() => false);

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
    const loading = inject(LoadingService);

    if (req.context.get(SKIP_LOADING)) {
        return next(req);
    }

    loading.begin();

    return next(req).pipe(
        finalize(() => {
            loading.end();
        })
    );
};
