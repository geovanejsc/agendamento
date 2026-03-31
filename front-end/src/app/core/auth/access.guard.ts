import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AccessService } from './access.service';
import { AccessRule } from './access.types';

export const accessGuard: CanActivateFn = (route) => {
  const access = inject(AccessService);
  const router = inject(Router);


  const rule = route.data?.['access'] as AccessRule | undefined;
  return access.has(rule) ? true : router.createUrlTree(['/forbidden']);
};