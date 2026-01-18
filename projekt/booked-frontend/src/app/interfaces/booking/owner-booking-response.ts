import { BookingResponse } from './booking-response';

export interface OwnerBookingResponse {
  readonly propertyId: number;
  readonly propertyName: string;
  readonly city: string;
  readonly address: string;
  readonly bookings: BookingResponse[];
}
