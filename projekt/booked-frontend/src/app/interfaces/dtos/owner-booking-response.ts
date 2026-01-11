import { BookingResponse } from './booking-response';

export interface OwnerBookingResponse {
  propertyId: number;
  propertyName: string;
  city: string;
  address: string;
  bookings: BookingResponse[];
}
