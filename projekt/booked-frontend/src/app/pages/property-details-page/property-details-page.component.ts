import {
  Component,
  inject,
  input,
  numberAttribute,
  computed,
  resource,
  signal,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { PropertyGalleryComponent } from '../../components/property-gallery/property-gallery.component';
import { PropertyInfoComponent } from '../../components/property-info/property-info.component';
import { AvailableRoomsListComponent } from '../../components/available-rooms-list/available-rooms-list.component';
import { PropertyReviewsComponent } from '../../components/property-reviews/property-reviews.component';
import { AvailabilitySearchComponent } from '../../components/availability-search/availability-search.component';
import { BookingProcessComponent } from '../../components/booking-process/booking-process.component';
import { Room } from '../../interfaces/room';

@Component({
  selector: 'app-property-details-page',
  imports: [
    ToastModule,
    DialogModule,
    AvailabilitySearchComponent,
    BookingProcessComponent,
    PropertyGalleryComponent,
    PropertyInfoComponent,
    AvailableRoomsListComponent,
    PropertyReviewsComponent,
  ],
  providers: [MessageService],
  templateUrl: './property-details-page.component.html',
})
export class PropertyDetailsPageComponent {
  private propertyService = inject(PropertyService);
  private searchService = inject(SearchService);
  private messageService = inject(MessageService);

  id = input.required<number, string>({ transform: numberAttribute });

  propertyResource = resource({
    params: () => this.id(),
    loader: ({ params: id }) => firstValueFrom(this.propertyService.getProperty(id)),
  });

  reviewsResource = resource({
    params: () => this.id(),
    loader: ({ params: id }) => firstValueFrom(this.propertyService.getReviews(id)),
  });

  roomsResource = resource({
    params: () => ({
      id: this.id(),
      dates: this.searchService.searchState().dates,
    }),
    loader: async ({ params }) => {
      const { id, dates } = params;
      if (dates && dates[0] && dates[1]) {
        return await firstValueFrom(this.propertyService.getAvailableRooms(id, dates[0], dates[1]));
      }
      return [];
    },
  });

  isBookingDialogVisible = signal(false);
  selectedRoom = signal<Room | null>(null);
  selectedDates = computed(() => {
    const dates = this.searchService.searchState().dates;
    return dates ? [dates[0], dates[1]] : [];
  });

  initiateBooking(room: Room) {
    const dates = this.selectedDates();

    if (!dates[0] || !dates[1]) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Brak dat',
        detail: 'Wybierz termin pobytu, aby dokonać rezerwacji.',
      });
      return;
    }

    this.selectedRoom.set(room);
    this.isBookingDialogVisible.set(true);
  }

  onBookingCompleted() {
    this.isBookingDialogVisible.set(false);
  }
}
