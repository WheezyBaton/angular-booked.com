import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { BookingService } from '../../services/booking/booking.service';
import { OwnerBookingResponse } from '../../interfaces/dtos/owner-booking-response';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AccordionModule } from 'primeng/accordion';
import { CardModule } from 'primeng/card';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-owner-bookings-page',
  imports: [
    TableModule,
    ButtonModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    AccordionModule,
    CardModule,
    CurrencyPipe,
    DatePipe,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './owner-bookings-page.component.html',
  styleUrl: './owner-bookings-page.component.scss',
})
export class OwnerBookingsPageComponent implements OnInit {
  private bookingService = inject(BookingService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  properties = signal<OwnerBookingResponse[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    this.isLoading.set(true);
    this.bookingService.getOwnerBookings().subscribe({
      next: (data) => {
        this.properties.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać rezerwacji.',
        });
        this.isLoading.set(false);
      },
    });
  }

  confirmAction(bookingId: number, type: 'CONFIRM' | 'COMPLETE') {
    const messages = {
      CONFIRM: {
        header: 'Potwierdzenie rezerwacji',
        message: 'Czy na pewno chcesz potwierdzić tę rezerwację? Status zmieni się na CONFIRMED.',
        action: () => this.bookingService.confirmBooking(bookingId),
      },
      COMPLETE: {
        header: 'Zakończenie pobytu',
        message: 'Czy chcesz zakończyć tę rezerwację (Check-out)? Status zmieni się na COMPLETED.',
        action: () => this.bookingService.completeBooking(bookingId),
      },
    };

    const config = messages[type];

    this.confirmationService.confirm({
      header: config.header,
      message: config.message,
      icon: 'pi pi-info-circle',
      acceptLabel: 'Tak',
      rejectLabel: 'Anuluj',
      accept: () => {
        config.action().subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sukces',
              detail: 'Operacja wykonana pomyślnie.',
            });
            this.loadBookings();
          },
          error: (err) => {
            console.error(err);
            this.messageService.add({
              severity: 'error',
              summary: 'Błąd',
              detail: 'Wystąpił problem podczas przetwarzania.',
            });
          },
        });
      },
    });
  }

  getStatusSeverity(
    status: string,
  ): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | undefined {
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
