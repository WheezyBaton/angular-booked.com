import { Component, input, output } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';
import { BookingResponse } from '../../interfaces/dtos/booking-response';

@Component({
  selector: 'app-my-bookings-list',
  imports: [
    TableModule,
    ButtonModule,
    TagModule,
    TooltipModule,
    CardModule,
    RouterModule,
    DatePipe,
    CurrencyPipe,
  ],
  templateUrl: './my-bookings-list.component.html',
  styleUrl: './my-bookings-list.component.scss',
})
export class MyBookingsListComponent {
  bookings = input.required<BookingResponse[]>();
  isLoading = input(false);

  cancelBooking = output<number>();
  report = output<number>();
  review = output<number>();

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    switch (status) {
      case 'CONFIRMED':
      case 'PAID':
        return 'success';
      case 'PENDING':
        return 'warn';
      case 'CANCELLED':
        return 'danger';
      case 'COMPLETED':
        return 'info';
      default:
        return 'info';
    }
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      PENDING: 'Oczekująca',
      CONFIRMED: 'Potwierdzona',
      PAID: 'Opłacona',
      CANCELLED: 'Anulowana',
      COMPLETED: 'Zakończona',
    };
    return labels[status] || status;
  }
}
