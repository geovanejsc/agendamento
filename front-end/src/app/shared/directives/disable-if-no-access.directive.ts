import { Directive, ElementRef, Input, Renderer2, effect, inject } from '@angular/core';
import { AccessService } from '../../core/auth/access.service';
import { AccessRule } from '../../core/auth/access.types';

@Directive({
  selector: '[appDisableIfNoAccess]',
  standalone: true,
})
export class DisableIfNoAccessDirective {
  private el = inject(ElementRef<HTMLElement>);
  private rd = inject(Renderer2);
  private access = inject(AccessService);

  private rule: AccessRule | null = null;

  @Input('appDisableIfNoAccess')
  set appDisableIfNoAccess(rule: AccessRule | null) {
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
    const node = this.el.nativeElement;

    // botão/input
    const isFormControl = node instanceof HTMLButtonElement || node instanceof HTMLInputElement;

    if (isFormControl) {
      this.rd.setProperty(node, 'disabled', !ok);
    } else {
      // link/div etc: simula disabled
      if (!ok) {
        this.rd.setAttribute(node, 'aria-disabled', 'true');
        this.rd.addClass(node, 'pointer-events-none');
        this.rd.addClass(node, 'opacity-50');
      } else {
        this.rd.removeAttribute(node, 'aria-disabled');
        this.rd.removeClass(node, 'pointer-events-none');
        this.rd.removeClass(node, 'opacity-50');
      }
    }
  }
}