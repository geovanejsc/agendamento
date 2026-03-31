import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiClientService } from '@/app/core/http/api-client.service';
import { SessionService } from './session.service';
import { Role } from './role';

type CurrentUserResponse = {
  id: string;
  email: string;
  name: string;
  status: string;
  role?: string;
};

@Injectable({ providedIn: 'root' })
export class AuthUserContextService {
  private readonly api = inject(ApiClientService);
  private readonly session = inject(SessionService);

  async hydrateRole() {
    const data = await firstValueFrom(
      this.api.get<CurrentUserResponse>('/users/me', { skipErrorToast: true })
    );

    const role = this.normalizeRole(data.role);
    this.session.setRole(role);

    return data;
  }

  async validAccess() {
    const data = await firstValueFrom(
      this.api.get<CurrentUserResponse>('/users/me', { skipErrorToast: true })
    );

    const role = this.normalizeRole(data.role);
    this.session.setRole(role);

    return data;
  }

  clear() {
    this.session.setRole(null);
  }

  setRoleSession(role: Role | null) {
    this.session.setRole(role);
  }

  private normalizeRole(role?: string | null): Role | null {
    if (!role || !role.trim()) {
      return null;
    }

    return role.trim();
  }
}
