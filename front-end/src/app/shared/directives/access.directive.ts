import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject } from '@angular/core';
import { AccessService } from '../../core/auth/access.service';
import { AccessRule } from '../../core/auth/access.types';

@Directive({
  selector: '[appAccess]',
  standalone: true,
})
export class AccessDirective {
  private tpl = inject(TemplateRef<any>);
  private vcr = inject(ViewContainerRef);
  private access = inject(AccessService);

  private rule: AccessRule | null = null;
  private rendered = false;

  @Input('appAccess')
  set appAccess(rule: AccessRule | null) {
    this.rule = rule;
    this.sync();
  }

  constructor() {
    effect(() => {
      this.access.currentRole();
      this.sync();
    });
  }

  private sync() {
    const ok = this.access.has(this.rule);
    if (ok && !this.rendered) {
      this.vcr.createEmbeddedView(this.tpl);
      this.rendered = true;
    } else if (!ok && this.rendered) {
      this.vcr.clear();
      this.rendered = false;
    }
  }
}