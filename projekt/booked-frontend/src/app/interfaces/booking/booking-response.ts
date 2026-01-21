import { BookingStatus } from './booking-status';
import { PropertySummaryDto } from '../property/property-summary-dto';
import { BaseBookingDates } from './base-booking-dates';

export interface BookingResponse extends BaseBookingDates {
  readonly id: number;
  readonly totalPrice: number;
  readonly status: BookingStatus;
  readonly roomName: string;
  readonly property: PropertySummaryDto;
}
