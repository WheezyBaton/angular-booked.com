import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { BookingService } from '../../services/booking/booking.service';
import { PropertyService } from '../../services/property/property.service'; // <-- Import serwisu
import { OwnerBookingResponse } from '../../interfaces/dtos/owner-booking-response';
import { ReviewDto } from '../../interfaces/dtos/review-dto'; // <-- Import DTO recenzji
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AccordionModule } from 'primeng/accordion';
import { CardModule } from 'primeng/card';
import { TooltipModule } from 'primeng/tooltip';
import { DividerModule } from 'primeng/divider'; // <-- Divider do oddzielenia sekcji
import { RatingModule } from 'primeng/rating'; // <-- Do wyświetlania gwiazdek
import { FormsModule } from '@angular/forms'; // <-- Potrzebne do RatingModule

@Component({
  selector: 'app-owner-bookings-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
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
    DividerModule,
    RatingModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './owner-bookings-page.component.html',
  styleUrl: './owner-bookings-page.component.scss'
})
export class OwnerBookingsPageComponent implements OnInit {
  private bookingService = inject(BookingService);
  private propertyService = inject(PropertyService); // <-- Wstrzyknięcie
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  properties = signal<OwnerBookingResponse[]>([]);
  isLoading = signal(true);

  // Cache na opinie: propertyId -> lista opinii
  reviewsCache = signal<Record<number, ReviewDto[]>>({});

  // Zbiór ID obiektów, dla których sekcja opinii jest rozwinięta
  reviewsVisible = signal<Set<number>>(new Set());

  // Stan ładowania dla konkretnych sekcji opinii
  loadingReviewsMap = signal<Record<number, boolean>>({});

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
        this.messageService.add({ severity: 'error', summary: 'Błąd', detail: 'Nie udało się pobrać rezerwacji.' });
        this.isLoading.set(false);
      }
    });
  }

  // --- NOWA METODA: Zarządzanie opiniami ---
  toggleReviews(propertyId: number) {
    const currentVisible = this.reviewsVisible();

    if (currentVisible.has(propertyId)) {
      // Jeśli widoczne -> ukryj
      currentVisible.delete(propertyId);
      this.reviewsVisible.set(new Set(currentVisible));
    } else {
      // Jeśli ukryte -> pokaż (i pobierz jeśli nie ma w cache)
      currentVisible.add(propertyId);
      this.reviewsVisible.set(new Set(currentVisible));

      if (!this.reviewsCache()[propertyId]) {
        this.loadReviewsForProperty(propertyId);
      }
    }
  }

  loadReviewsForProperty(propertyId: number) {
    // Ustaw flagę ładowania dla tego konkretnego obiektu
    this.loadingReviewsMap.update(map => ({ ...map, [propertyId]: true }));

    this.propertyService.getReviews(propertyId).subscribe({
      next: (reviews) => {
        this.reviewsCache.update(cache => ({ ...cache, [propertyId]: reviews }));
        this.loadingReviewsMap.update(map => ({ ...map, [propertyId]: false }));
      },
      error: (err) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Błąd', detail: 'Nie udało się pobrać opinii.' });
        this.loadingReviewsMap.update(map => ({ ...map, [propertyId]: false }));
      }
    });
  }

  confirmAction(bookingId: number, type: 'CONFIRM' | 'COMPLETE') {
    const messages = {
      CONFIRM: {
        header: 'Potwierdzenie rezerwacji',
        message: 'Czy na pewno chcesz potwierdzić tę rezerwację? Status zmieni się na CONFIRMED.',
        action: () => this.bookingService.confirmBooking(bookingId)
      },
      COMPLETE: {
        header: 'Zakończenie pobytu',
        message: 'Czy chcesz zakończyć tę rezerwację (Check-out)? Status zmieni się na COMPLETED.',
        action: () => this.bookingService.completeBooking(bookingId)
      }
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
            this.messageService.add({ severity: 'success', summary: 'Sukces', detail: 'Operacja wykonana pomyślnie.' });
            this.loadBookings();
          },
          error: (err) => {
            console.error(err);
            this.messageService.add({ severity: 'error', summary: 'Błąd', detail: 'Wystąpił problem podczas przetwarzania.' });
          }
        });
      }
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | undefined {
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
