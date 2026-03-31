import { Injectable, Logger } from '@nestjs/common';
import { AuthEmailProviderPort } from '../contracts/auth-email-provider.port';

@Injectable()
export class LoggingAuthEmailProviderAdapter implements AuthEmailProviderPort {
  private readonly logger = new Logger(LoggingAuthEmailProviderAdapter.name);

  async sendTenantSignupConfirmationEmail(input: {
    to: string;
    name: string;
    actionLink: string;
  }): Promise<void> {
    this.logger.warn(
      [
        'Tenant signup confirmation email provider not configured.',
        `Recipient: ${input.to}`,
        `Name: ${input.name}`,
        `Action link: ${input.actionLink}`,
      ].join(' '),
    );
  }
}
