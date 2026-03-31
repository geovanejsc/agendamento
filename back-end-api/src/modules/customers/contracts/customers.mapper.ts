import { CustomerRecord } from './customers.types';

export function toCustomerResponse(customer: CustomerRecord) {
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    notes: customer.notes,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
}
