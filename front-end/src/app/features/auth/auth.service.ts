import { ApiClientService } from '@/app/core/http/api-client.service';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type RegisterTenantDto = {
    name: string;
    document: string;
    documentType: 'CPF' | 'CNPJ';
    phone: string;
    email: string;
    password: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly api = inject(ApiClientService);

    registerTenant(dto: RegisterTenantDto): Observable<any> {
        return this.api.post('/tenants/register', dto);
    }

    forgotPassword(email: string): Observable<{ message: string }> {
        return this.api.post('/auth/forgot-password', { email });
    }
}
