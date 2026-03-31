import type { MenuItem } from 'primeng/api';
import { AccessService } from './access.service';

export function filterMenuByAccess(items: MenuItem[], access: AccessService): MenuItem[] {
  const out: MenuItem[] = [];

  for (const item of items ?? []) {
    const anyItem = item as any;

    const rule = access.normalizeRule(anyItem);
    if (!access.has(rule)) continue;

    const children = item.items ? filterMenuByAccess(item.items, access) : undefined;

    if (item.items && (!children || children.length === 0)) continue;

    out.push({ ...item, ...(children ? { items: children } : {}) });
  }

  return out;
}