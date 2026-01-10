import { Component, inject, input, numberAttribute, computed, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, of } from 'rxjs';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { AsyncPipe, CurrencyPipe, DatePipe, CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { GalleriaModule } from 'primeng/galleria';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { AvailabilitySearchComponent } from '../../components/availability-search/availability-search.component';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Room } from '../../interfaces/room';
import { DialogModule } from 'primeng/dialog';
import { BookingProcessComponent } from '../../components/booking-process/booking-process.component';

@Component({
  selector: 'app-property-details-page',
  imports: [
    CommonModule,
    AsyncPipe,
    CurrencyPipe,
    DatePipe,
    GalleriaModule,
    ToastModule,
    AvailabilitySearchComponent,
    DialogModule,
    BookingProcessComponent
  ],
  providers: [MessageService, DatePipe],
  templateUrl: './property-details-page.component.html',
  styleUrl: './property-details-page.component.scss',
})
export class PropertyDetailsPageComponent {
  environment = environment;
  private propertyService = inject(PropertyService);
  private searchService = inject(SearchService);
  private messageService = inject(MessageService);

  id = input.required<number, string>({ transform: numberAttribute });

  isBookingDialogVisible = signal(false);
  selectedRoom = signal<Room | null>(null);
  selectedDates = signal<Date[]>([]);

  property$ = toObservable(this.id).pipe(switchMap((id) => this.propertyService.getProperty(id)));
  reviews$ = toObservable(this.id).pipe(switchMap((id) => this.propertyService.getReviews(id)));

  private idSignal = toSignal(toObservable(this.id));

  availableRooms$ = toObservable(
    computed(() => {
      const searchState = this.searchService.searchState();
      const propId = this.idSignal();

      if (propId && searchState.dates && searchState.dates[0] && searchState.dates[1]) {
        return { id: propId, start: searchState.dates[0], end: searchState.dates[1] };
      }
      return null;
    }),
  ).pipe(
    switchMap((params) => {
      if (!params) return of([]);
      return this.propertyService.getAvailableRooms(params.id, params.start, params.end);
    }),
  );

  responsiveOptions = [
    { breakpoint: '1024px', numVisible: 5 },
    { breakpoint: '768px', numVisible: 3 },
    { breakpoint: '560px', numVisible: 1 },
  ];

  getImages(property: PropertyDto) {
    if (!property.photoUrls) return [];
    return property.photoUrls.map((url) => ({
      itemImageSrc: this.environment.url + `/uploads/` + url,
      thumbnailImageSrc: this.environment.url + `/uploads/` + url,
      alt: property.name,
    }));
  }

  initiateBooking(room: Room) {
    const searchState = this.searchService.searchState();

    if (!searchState.dates || !searchState.dates[0] || !searchState.dates[1]) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Brak dat',
        detail: 'Wybierz termin pobytu powyżej, aby dokonać rezerwacji.',
      });
      return;
    }

    this.selectedRoom.set(room);
    this.selectedDates.set([searchState.dates[0], searchState.dates[1]]);
    this.isBookingDialogVisible.set(true);
  }

  onBookingCompleted() {
    this.isBookingDialogVisible.set(false);
  }
}
