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
import { AccordionModule } from 'primeng/accordion';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { BookingService } from '../../services/booking/booking.service';
import { AuthService } from '../../services/auth/auth.service';
import { OwnerBookingResponse } from '../../interfaces/booking/owner-booking-response';
import { OwnerBookingsTableComponent } from '../../components/owner/bookings/owner-bookings-table/owner-bookings-table.component';
import { PropertyReviewsComponent } from '../../components/properties/details/property-reviews/property-reviews.component';
import { ReportFormComponent } from '../../components/shared/forms/report-form/report-form.component';

@Component({
  selector: 'app-owner-bookings-page',
  imports: [
    AccordionModule,
    TagModule,
    DividerModule,
    ButtonModule,
    OwnerBookingsTableComponent,
    PropertyReviewsComponent,
    ReportFormComponent,
  ],
  templateUrl: './owner-bookings-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerBookingsPageComponent {
  private readonly bookingService = inject(BookingService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  protected readonly authService = inject(AuthService);

  public readonly bookingsResource: ResourceRef<OwnerBookingResponse[] | undefined> = resource({
    loader: () => firstValueFrom(this.bookingService.getOwnerBookings()),
  });

  public readonly isReportDialogVisible: WritableSignal<boolean> = signal(false);
  public readonly reportBookingId: WritableSignal<number | null> = signal(null);

  public handleReload(): void {
    this.bookingsResource.reload();
  }

  public handleReport(bookingId: number): void {
    this.reportBookingId.set(bookingId);
    this.isReportDialogVisible.set(true);
  }

  public handleConfirm(bookingId: number): void {
    this.confirmAction(bookingId, 'CONFIRM');
  }

  public handleComplete(bookingId: number): void {
    this.confirmAction(bookingId, 'COMPLETE');
  }

  private confirmAction(bookingId: number, type: 'CONFIRM' | 'COMPLETE'): void {
    const config = {
      CONFIRM: {
        header: 'Potwierdzenie rezerwacji',
        message: 'Czy na pewno chcesz potwierdzić tę rezerwację?',
        action: () => this.bookingService.confirmBooking(bookingId),
      },
      COMPLETE: {
        header: 'Zakończenie pobytu',
        message: 'Czy zakończyć pobyt gości (Check-out)?',
        action: () => this.bookingService.completeBooking(bookingId),
      },
    }[type];

    this.confirmationService.confirm({
      header: config.header,
      message: config.message,
      icon: 'pi pi-info-circle',
      acceptLabel: 'Tak',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-primary',
      rejectButtonStyleClass: 'p-button-text',
      accept: async () => {
        await firstValueFrom(config.action());

        this.messageService.add({
          severity: 'success',
          summary: 'Sukces',
          detail: 'Status rezerwacji został zaktualizowany.',
        });

        this.bookingsResource.reload();
      },
    });
  }
}
