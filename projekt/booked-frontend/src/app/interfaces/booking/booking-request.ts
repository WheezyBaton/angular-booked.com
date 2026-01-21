import { BaseBookingDates } from './base-booking-dates';

export interface BookingRequest extends BaseBookingDates {
  readonly roomId: number;
}
