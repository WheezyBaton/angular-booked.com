import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'customDate',
  pure: false,
})
export class CustomDatePipe implements PipeTransform {
  transform(date: Date, hour?: number): Date {
    return new Date(date.setHours(hour ?? 0, 0, 0, 0));
  }
}
