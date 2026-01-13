import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { BookingResponse } from '../../interfaces/dtos/booking-response';

@Component({
  selector: 'app-booking-success',
  imports: [ButtonModule, TagModule],
  templateUrl: './booking-success.component.html',
  styleUrl: './booking-success.component.scss',
})
export class BookingSuccessComponent {
  booking = input.required<BookingResponse>();
  closed = output<void>();
}
