import { Component, input, output } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { BookingResponse } from '../../interfaces/dtos/booking-response';

@Component({
  selector: 'app-owner-bookings-table',
  imports: [TableModule, ButtonModule, TagModule, TooltipModule, CurrencyPipe, DatePipe],
  templateUrl: './owner-bookings-table.component.html',
  styleUrl: './owner-bookings-table.component.scss',
})
export class OwnerBookingsTableComponent {
  bookings = input.required<BookingResponse[]>();

  confirm = output<number>();
  complete = output<number>();
  report = output<number>();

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
        return 'secondary';
    }
  }
}
