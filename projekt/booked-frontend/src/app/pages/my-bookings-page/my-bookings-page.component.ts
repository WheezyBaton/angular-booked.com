import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { BookingService } from '../../services/booking/booking.service';
import { BookingResponse } from '../../interfaces/dtos/booking-response';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { RouterModule } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';
import { ReportFormComponent } from '../../components/report-form/report-form.component';
import { ReviewFormComponent } from '../../components/review-form/review-form.component';

@Component({
  selector: 'app-my-bookings-page',
  imports: [
    CurrencyPipe,
    DatePipe,
    TableModule,
    ButtonModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    CardModule,
    RouterModule,
    TooltipModule,
    ReportFormComponent,
    ReviewFormComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './my-bookings-page.component.html',
  styleUrl: './my-bookings-page.component.scss',
})
export class MyBookingsPageComponent implements OnInit {
  private bookingService = inject(BookingService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  bookings = signal<BookingResponse[]>([]);
  isLoading = signal(true);
  isReportDialogVisible = signal(false);
  reportBookingId = signal<number | null>(null);
  isReviewDialogVisible = signal(false);
  reviewBookingId = signal<number | null>(null);

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    this.isLoading.set(true);
    this.bookingService.getMyBookings().subscribe({
      next: (data) => {
        this.bookings.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać rezerwacji.',
        });
        this.isLoading.set(false);
      },
    });
  }

  openReportDialog(bookingId: number) {
    this.reportBookingId.set(bookingId);
    this.isReportDialogVisible.set(true);
  }

  openReviewDialog(bookingId: number) {
    this.reviewBookingId.set(bookingId);
    this.isReviewDialogVisible.set(true);
  }

  confirmCancellation(bookingId: number) {
    this.confirmationService.confirm({
      message: 'Czy na pewno chcesz anulować tę rezerwację?',
      header: 'Potwierdzenie',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Tak',
      rejectLabel: 'Nie',
      accept: () => {
        this.cancelBooking(bookingId);
      },
    });
  }

  cancelBooking(id: number) {
    this.bookingService.cancelBooking(id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sukces',
          detail: 'Rezerwacja została anulowana.',
        });
        this.loadBookings();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się anulować rezerwacji.',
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
