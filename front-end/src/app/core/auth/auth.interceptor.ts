import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { supabase } from '@/app/core/supabase/supabase.client';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.headers.has('Authorization')) {
    return next(req);
  }

  const auth = inject(AuthService);
  const currentToken = auth.session()?.access_token;

  if (currentToken) {
    return next(req.clone({
      setHeaders: { Authorization: `Bearer ${currentToken}` },
    }));
  }

  return from(supabase.auth.getSession()).pipe(
    switchMap(({ data }) => {
      const token = data.session?.access_token;
      if (!token) return next(req);

      return next(req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      }));
    })
  );
};
