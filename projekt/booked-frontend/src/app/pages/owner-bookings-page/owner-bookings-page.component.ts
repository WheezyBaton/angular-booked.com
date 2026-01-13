import { Component, inject, resource, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AccordionModule } from 'primeng/accordion';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { MessageService, ConfirmationService } from 'primeng/api';
import { BookingService } from '../../services/booking/booking.service';
import { PropertyService } from '../../services/property/property.service';
import { ReviewDto } from '../../interfaces/dtos/review-dto';
import { OwnerBookingsTableComponent } from '../../components/owner-bookings-table/owner-bookings-table.component';
import { OwnerPropertyReviewsComponent } from '../../components/owner-property-reviews/owner-property-reviews.component';
import { ReportFormComponent } from '../../components/report-form/report-form.component';

@Component({
  selector: 'app-owner-bookings-page',
  imports: [
    ToastModule,
    ConfirmDialogModule,
    AccordionModule,
    TagModule,
    DividerModule,
    ButtonModule,
    OwnerBookingsTableComponent,
    OwnerPropertyReviewsComponent,
    ReportFormComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './owner-bookings-page.component.html',
})
export class OwnerBookingsPageComponent {
  private bookingService = inject(BookingService);
  private propertyService = inject(PropertyService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  bookingsResource = resource({
    loader: () => firstValueFrom(this.bookingService.getOwnerBookings()),
  });

  reviewsCache = signal<Record<number, ReviewDto[]>>({});
  reviewsVisible = signal<Set<number>>(new Set());
  reviewsLoading = signal<Set<number>>(new Set());

  isReportDialogVisible = signal(false);
  reportBookingId = signal<number | null>(null);

  handleReload() {
    this.bookingsResource.reload();
  }

  handleReport(bookingId: number) {
    this.reportBookingId.set(bookingId);
    this.isReportDialogVisible.set(true);
  }

  handleConfirm(bookingId: number) {
    this.confirmAction(bookingId, 'CONFIRM');
  }

  handleComplete(bookingId: number) {
    this.confirmAction(bookingId, 'COMPLETE');
  }

  private confirmAction(bookingId: number, type: 'CONFIRM' | 'COMPLETE') {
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
      accept: () => {
        config.action().subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sukces',
              detail: 'Zaktualizowano status.',
            });
            this.bookingsResource.reload();
          },
          error: () =>
            this.messageService.add({
              severity: 'error',
              summary: 'Błąd',
              detail: 'Operacja nieudana.',
            }),
        });
      },
    });
  }

  toggleReviews(propertyId: number) {
    const visibleSet = new Set(this.reviewsVisible());

    if (visibleSet.has(propertyId)) {
      visibleSet.delete(propertyId);
    } else {
      visibleSet.add(propertyId);
      if (!this.reviewsCache()[propertyId]) {
        this.loadReviews(propertyId);
      }
    }

    this.reviewsVisible.set(visibleSet);
  }

  private loadReviews(propertyId: number) {
    this.reviewsLoading.update((s) => {
      const n = new Set(s);
      n.add(propertyId);
      return n;
    });

    this.propertyService.getReviews(propertyId).subscribe({
      next: (reviews) => {
        this.reviewsCache.update((cache) => ({ ...cache, [propertyId]: reviews }));
        this.reviewsLoading.update((s) => {
          const n = new Set(s);
          n.delete(propertyId);
          return n;
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać opinii.',
        });
        this.reviewsLoading.update((s) => {
          const n = new Set(s);
          n.delete(propertyId);
          return n;
        });
      },
    });
  }
}
