import {
  Component,
  inject,
  resource,
  signal,
  ChangeDetectionStrategy,
  ResourceRef,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AccordionModule } from 'primeng/accordion';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { BookingService } from '../../services/booking/booking.service';
import { PropertyService } from '../../services/property/property.service';
import { ReviewDto } from '../../interfaces/review/review-dto';
import { OwnerBookingResponse } from '../../interfaces/booking/owner-booking-response';
import { OwnerBookingsTableComponent } from '../../components/owner/bookings/owner-bookings-table/owner-bookings-table.component';
import { OwnerPropertyReviewsComponent } from '../../components/owner/reviews/owner-property-reviews/owner-property-reviews.component';
import { ReportFormComponent } from '../../components/shared/forms/report-form/report-form.component';

@Component({
  selector: 'app-owner-bookings-page',
  imports: [
    AccordionModule,
    TagModule,
    DividerModule,
    ButtonModule,
    OwnerBookingsTableComponent,
    OwnerPropertyReviewsComponent,
    ReportFormComponent,
  ],
  templateUrl: './owner-bookings-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerBookingsPageComponent {
  private readonly bookingService = inject(BookingService);
  private readonly propertyService = inject(PropertyService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  public readonly bookingsResource: ResourceRef<OwnerBookingResponse[] | undefined> = resource({
    loader: () => firstValueFrom(this.bookingService.getOwnerBookings()),
  });

  public readonly reviewsCache = signal<Record<number, ReviewDto[] | undefined>>({});
  public readonly reviewsVisible = signal<Set<number>>(new Set());
  public readonly reviewsLoading = signal<Set<number>>(new Set());

  public readonly isReportDialogVisible = signal<boolean>(false);
  public readonly reportBookingId = signal<number | null>(null);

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
        try {
          await firstValueFrom(config.action());

          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Status rezerwacji został zaktualizowany.',
          });

          this.bookingsResource.reload();
        } catch (err) {
          console.error(err);
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: 'Operacja nie powiodła się. Spróbuj ponownie.',
          });
        }
      },
    });
  }

  public toggleReviews(propertyId: number): void {
    this.reviewsVisible.update((currentSet) => {
      const newSet = new Set(currentSet);
      if (newSet.has(propertyId)) {
        newSet.delete(propertyId);
      } else {
        newSet.add(propertyId);
        if (!this.reviewsCache()[propertyId]) {
          void this.loadReviews(propertyId);
        }
      }

      return newSet;
    });
  }

  private async loadReviews(propertyId: number): Promise<void> {
    this.reviewsLoading.update((s) => {
      const n = new Set(s);
      n.add(propertyId);

      return n;
    });

    try {
      const reviews = await firstValueFrom(this.propertyService.getReviews(propertyId));

      this.reviewsCache.update((cache) => ({
        ...cache,
        [propertyId]: reviews,
      }));
    } catch (err) {
      console.error(err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd pobierania',
        detail: 'Nie udało się pobrać opinii dla tego obiektu.',
      });
    } finally {
      this.reviewsLoading.update((s) => {
        const n = new Set(s);
        n.delete(propertyId);

        return n;
      });
    }
  }
}
