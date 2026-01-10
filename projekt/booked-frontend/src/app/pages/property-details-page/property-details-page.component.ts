import { Component, inject, input, numberAttribute, computed, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, of, firstValueFrom } from 'rxjs';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { GalleriaModule } from 'primeng/galleria';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { AvailabilitySearchComponent } from '../../components/availability-search/availability-search.component';
import { BookingService } from '../../services/booking/booking.service';
import { UserService } from '../../services/user/user.service';
import { AuthService } from '../../services/auth/auth.service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { BookingRequest } from '../../interfaces/dtos/booking-request';
import { Room } from '../../interfaces/room';

@Component({
  selector: 'app-property-details-page',
  imports: [
    AsyncPipe,
    CurrencyPipe,
    DatePipe,
    GalleriaModule,
    ToastModule,
    AvailabilitySearchComponent,
  ],
  providers: [MessageService, DatePipe],
  templateUrl: './property-details-page.component.html',
  styleUrl: './property-details-page.component.scss',
})
export class PropertyDetailsPageComponent {
  environment = environment;
  private propertyService = inject(PropertyService);
  private searchService = inject(SearchService);
  private bookingService = inject(BookingService);
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  private datePipe = inject(DatePipe);

  id = input.required<number, string>({ transform: numberAttribute });

  isBookingLoading = signal(false);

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

  async bookRoom(room: Room) {
    if (!this.authService.isLoggedIn()) {
      this.messageService.add({
        severity: 'info',
        summary: 'Zaloguj się',
        detail: 'Musisz być zalogowany, aby rezerwować.',
      });
      setTimeout(() => this.router.navigate(['/login']), 1000);
      return;
    }

    const searchState = this.searchService.searchState();
    if (!searchState.dates || !searchState.dates[0] || !searchState.dates[1]) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Brak dat',
        detail: 'Wybierz termin pobytu powyżej.',
      });
      return;
    }

    this.isBookingLoading.set(true);

    try {
      const user = await firstValueFrom(this.userService.getMe());

      const bookingData: BookingRequest = {
        userId: user.id,
        roomId: room.id,
        checkInDate: this.datePipe.transform(searchState.dates[0], 'yyyy-MM-dd')!,
        checkOutDate: this.datePipe.transform(searchState.dates[1], 'yyyy-MM-dd')!,
      };

      await firstValueFrom(this.bookingService.createBooking(bookingData));

      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: 'Rezerwacja została złożona!',
      });
    } catch (error) {
      console.error(error);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Nie udało się złożyć rezerwacji.',
      });
    } finally {
      this.isBookingLoading.set(false);
    }
  }
}
