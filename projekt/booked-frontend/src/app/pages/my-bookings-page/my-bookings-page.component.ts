import {
  Component,
  inject,
  resource,
  signal,
  ChangeDetectionStrategy,
  ResourceRef,
  WritableSignal,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { MessageService, ConfirmationService } from 'primeng/api';
import { BookingService } from '../../services/booking/booking.service';
import { MyBookingsListComponent } from '../../components/my-bookings-list/my-bookings-list.component';
import { ReportFormComponent } from '../../components/report-form/report-form.component';
import { ReviewFormComponent } from '../../components/review-form/review-form.component';
import { BookingResponse } from '../../interfaces/dtos/booking-response';

@Component({
  selector: 'app-my-bookings-page',
  imports: [
    ConfirmDialogModule,
    MessageModule,
    MyBookingsListComponent,
    ReportFormComponent,
    ReviewFormComponent,
  ],
  templateUrl: './my-bookings-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ConfirmationService],
})
export class MyBookingsPageComponent {
  private readonly bookingService: BookingService = inject(BookingService);
  private readonly messageService: MessageService = inject(MessageService);
  private readonly confirmationService: ConfirmationService = inject(ConfirmationService);

  public readonly bookingsResource: ResourceRef<BookingResponse[] | undefined> = resource({
    loader: async (): Promise<BookingResponse[]> =>
      await firstValueFrom(this.bookingService.getMyBookings()),
  });

  public readonly isReportDialogVisible: WritableSignal<boolean> = signal<boolean>(false);
  public readonly reportBookingId: WritableSignal<number | null> = signal<number | null>(null);

  public readonly isReviewDialogVisible: WritableSignal<boolean> = signal<boolean>(false);
  public readonly reviewBookingId: WritableSignal<number | null> = signal<number | null>(null);

  public handleReport(bookingId: number): void {
    this.reportBookingId.set(bookingId);
    this.isReportDialogVisible.set(true);
  }

  public handleReview(bookingId: number): void {
    this.reviewBookingId.set(bookingId);
    this.isReviewDialogVisible.set(true);
  }

  public handleCancel(bookingId: number): void {
    this.confirmationService.confirm({
      message: 'Czy na pewno chcesz anulować tę rezerwację?',
      header: 'Potwierdzenie',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Tak',
      rejectLabel: 'Nie',
      accept: async (): Promise<void> => {
        try {
          await firstValueFrom(this.bookingService.cancelBooking(bookingId));

          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Rezerwacja została anulowana.',
          });

          this.bookingsResource.reload();
        } catch (err: unknown) {
          console.error(err);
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
