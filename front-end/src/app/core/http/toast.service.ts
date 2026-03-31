import { Injectable, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { AppError } from '@/app/core/http/api-error';

@Injectable({ providedIn: 'root' })
export class ToastService {
    private readonly messageService = inject(MessageService);

    success(detail: string, summary = 'Sucesso', life = 3000) {
        this.messageService.add({ severity: 'success', summary, detail, life });
    }

    info(detail: string, summary = 'Informação', life = 3000) {
        this.messageService.add({ severity: 'info', summary, detail });
    }

    warn(detail: string, summary = 'Atenção', life = 3000) {
        this.messageService.add({ severity: 'warn', summary, detail });
    }

    error(detail: string, summary = 'Ops!') {
        this.messageService.add({ severity: 'error', summary, detail });
    }

    fromAppError(error: AppError) {
        this.error(error.message);
    }
}
