import { PaginationInput, PaginatedResult } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { CreateCustomerInput, CustomerRecord, UpdateCustomerInput } from './customers.types';

export interface CustomersManagementContract {
  createCustomer(
    currentUser: AuthenticatedUser,
    input: CreateCustomerInput,
  ): Promise<CustomerRecord>;
  listCustomers(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<CustomerRecord>>;
  getCustomer(currentUser: AuthenticatedUser, customerId: string): Promise<CustomerRecord>;
  updateCustomer(
    currentUser: AuthenticatedUser,
    customerId: string,
    input: UpdateCustomerInput,
  ): Promise<CustomerRecord>;
}
