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
import { AccordionModule } from 'primeng/accordion';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { BookingService } from '../../services/booking/booking.service';
import { PropertyService } from '../../services/property/property.service';
import { ReviewDto } from '../../interfaces/dtos/review-dto';
import { OwnerBookingResponse } from '../../interfaces/dtos/owner-booking-response';
import { OwnerBookingsTableComponent } from '../../components/owner-bookings-table/owner-bookings-table.component';
import { OwnerPropertyReviewsComponent } from '../../components/owner-property-reviews/owner-property-reviews.component';
import { ReportFormComponent } from '../../components/report-form/report-form.component';

@Component({
  selector: 'app-owner-bookings-page',
  imports: [
    ConfirmDialogModule,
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
  private readonly bookingService: BookingService = inject(BookingService);
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly messageService: MessageService = inject(MessageService);
  private readonly confirmationService: ConfirmationService = inject(ConfirmationService);

  public readonly bookingsResource: ResourceRef<OwnerBookingResponse[] | undefined> = resource({
    loader: async (): Promise<OwnerBookingResponse[]> =>
      await firstValueFrom(this.bookingService.getOwnerBookings()),
  });

  public readonly reviewsCache: WritableSignal<Record<number, ReviewDto[] | undefined>> = signal(
    {},
  );
  public readonly reviewsVisible: WritableSignal<Set<number>> = signal(new Set<number>());
  public readonly reviewsLoading: WritableSignal<Set<number>> = signal(new Set<number>());

  public readonly isReportDialogVisible: WritableSignal<boolean> = signal<boolean>(false);
  public readonly reportBookingId: WritableSignal<number | null> = signal<number | null>(null);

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
    const messages = {
      CONFIRM: {
        header: 'Potwierdzenie',
        message: 'Czy chcesz potwierdzić tę rezerwację?',
        action: () => this.bookingService.confirmBooking(bookingId),
      },
      COMPLETE: {
        header: 'Zakończenie',
        message: 'Czy zakończyć pobyt (Check-out)?',
        action: () => this.bookingService.completeBooking(bookingId),
      },
    };

    const config = messages[type];

    this.confirmationService.confirm({
      header: config.header,
      message: config.message,
      icon: 'pi pi-info-circle',
      accept: (): void => {
        config.action().subscribe({
          next: (): void => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sukces',
              detail: 'Zaktualizowano status.',
            });
            this.bookingsResource.reload();
          },
          error: (): void => {
            this.messageService.add({
              severity: 'error',
              summary: 'Błąd',
              detail: 'Operacja nieudana.',
            });
          },
        });
      },
    });
  }

  public toggleReviews(propertyId: number): void {
    const visibleSet: Set<number> = new Set<number>(this.reviewsVisible());

    if (visibleSet.has(propertyId)) {
      visibleSet.delete(propertyId);
    } else {
      visibleSet.add(propertyId);
      const cacheValue = this.reviewsCache()[propertyId];
      if (!cacheValue) {
        this.loadReviews(propertyId);
      }
    }

    this.reviewsVisible.set(visibleSet);
  }

  private loadReviews(propertyId: number): void {
    this.reviewsLoading.update((s: Set<number>): Set<number> => {
      const n: Set<number> = new Set<number>(s);
      n.add(propertyId);

      return n;
    });

    this.propertyService.getReviews(propertyId).subscribe({
      next: (reviews: ReviewDto[]): void => {
        this.reviewsCache.update((cache: Record<number, ReviewDto[] | undefined>) => ({
          ...cache,
          [propertyId]: reviews,
        }));
        this.reviewsLoading.update((s: Set<number>): Set<number> => {
          const n: Set<number> = new Set<number>(s);
          n.delete(propertyId);

          return n;
        });
      },
      error: (): void => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać opinii.',
        });
        this.reviewsLoading.update((s: Set<number>): Set<number> => {
          const n: Set<number> = new Set<number>(s);
          n.delete(propertyId);

          return n;
        });
      },
    });
  }
}
