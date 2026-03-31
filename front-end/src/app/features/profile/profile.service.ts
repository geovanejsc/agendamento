import { ApiClientService } from '@/app/core/http/api-client.service';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ProfileOverview, UpdateMyProfileInput } from './profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly api = inject(ApiClientService);

  getProfileOverview(): Observable<ProfileOverview> {
    return this.api.get<any>('/users/me').pipe(
      map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
        role: user.role,
        status: user.status,
      }))
    );
  }

  updateMyProfile(input: UpdateMyProfileInput): Observable<ProfileOverview> {
    return this.api.patch<any>('/users/me', {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
    }).pipe(
      map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
        role: input.role ?? user.role ?? '',
        status: user.status,
      }))
    );
  }
}
