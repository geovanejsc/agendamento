import { ServiceRecord } from './services.types';

export function toServiceResponse(service: ServiceRecord) {
  return {
    id: service.id,
    name: service.name,
    durationInMinutes: service.durationInMinutes,
    priceInCents: service.priceInCents,
    status: service.status,
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  };
}
