import { Pipe, PipeTransform } from '@angular/core';
import { BOOKING_STATUS_LABELS } from '../severity/severity.constants';

@Pipe({
  name: 'bookingLabel',
})
export class BookingLabelPipe implements PipeTransform {
  public transform(status: string | undefined | null): string {
    if (!status) return '';

    return BOOKING_STATUS_LABELS[status] ?? status;
  }
}
