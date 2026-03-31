import { Injectable } from '@angular/core';
import { SessionService } from './session.service';
import { AccessRule, AccessRuleLike } from './access.types';
import { Role } from './role';

@Injectable({ providedIn: 'root' })
export class AccessService {
  constructor(private session: SessionService) {}

  currentRole(): Role | null {
    return this.session.role();
  }

  has(rule?: AccessRule | null): boolean {
    if (!rule) return true;
    
    const role = this.currentRole();
    if (!role) return false;
    
    if (rule.except?.includes(role)) return false;
    
    if (rule.only && rule.only.length > 0) {
      return rule.only.includes(role);
    }

    return true;
  }

  normalizeRule(like?: AccessRuleLike | null): AccessRule | null {
    if (!like) return null;
    return like.access ?? { only: like.only, except: like.except };
  }
}
