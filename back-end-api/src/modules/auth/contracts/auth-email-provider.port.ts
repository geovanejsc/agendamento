export interface AuthEmailProviderPort {
  sendTenantSignupConfirmationEmail(input: {
    to: string;
    name: string;
    actionLink: string;
  }): Promise<void>;
}
