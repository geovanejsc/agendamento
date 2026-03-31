import { Injectable, signal } from '@angular/core';
import { Role } from './role';

@Injectable({ providedIn: 'root' })
export class SessionService {
  readonly role = signal<Role | null>(null);

  setRole(role: Role | null) {
    this.role.set(role);
  }
}
