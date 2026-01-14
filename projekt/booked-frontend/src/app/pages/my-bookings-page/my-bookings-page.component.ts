import { Component, inject, resource, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { MessageService, ConfirmationService } from 'primeng/api';
import { BookingService } from '../../services/booking/booking.service';
import { MyBookingsListComponent } from '../../components/my-bookings-list/my-bookings-list.component';
import { ReportFormComponent } from '../../components/report-form/report-form.component';
import { ReviewFormComponent } from '../../components/review-form/review-form.component';

@Component({
  selector: 'app-my-bookings-page',
  imports: [
    ToastModule,
    ConfirmDialogModule,
    MessageModule,
    MyBookingsListComponent,
    ReportFormComponent,
    ReviewFormComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './my-bookings-page.component.html',
})
export class MyBookingsPageComponent {
  private bookingService = inject(BookingService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  bookingsResource = resource({
    loader: () => firstValueFrom(this.bookingService.getMyBookings()),
  });

  isReportDialogVisible = signal(false);
  reportBookingId = signal<number | null>(null);

  isReviewDialogVisible = signal(false);
  reviewBookingId = signal<number | null>(null);

  handleReport(bookingId: number) {
    this.reportBookingId.set(bookingId);
    this.isReportDialogVisible.set(true);
  }

  handleReview(bookingId: number) {
    this.reviewBookingId.set(bookingId);
    this.isReviewDialogVisible.set(true);
  }

  handleCancel(bookingId: number) {
    this.confirmationService.confirm({
      message: 'Czy na pewno chcesz anulować tę rezerwację?',
      header: 'Potwierdzenie',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Tak',
      rejectLabel: 'Nie',
      accept: async () => {
        try {
          await firstValueFrom(this.bookingService.cancelBooking(bookingId));

          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Rezerwacja została anulowana.',
          });

          this.bookingsResource.reload();
        } catch {
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: 'Nie udało się anulować rezerwacji.',
          });
        }
      },
    });
  }
}
