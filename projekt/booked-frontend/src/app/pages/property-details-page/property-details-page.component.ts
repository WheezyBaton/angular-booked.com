import {
  Component,
  inject,
  input,
  numberAttribute,
  computed,
  resource,
  signal,
  ChangeDetectionStrategy,
  InputSignalWithTransform,
  ResourceRef,
  WritableSignal,
  Signal,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { PropertyGalleryComponent } from '../../components/properties/details/property-gallery/property-gallery.component';
import { PropertyInfoComponent } from '../../components/properties/details/property-info/property-info.component';
import { AvailableRoomsListComponent } from '../../components/properties/details/available-rooms-list/available-rooms-list.component';
import { PropertyReviewsComponent } from '../../components/properties/details/property-reviews/property-reviews.component';
import { AvailabilitySearchComponent } from '../../components/properties/search/availability-search/availability-search.component';
import { BookingProcessComponent } from '../../components/booking/booking-process/booking-process.component';
import { RoomDto } from '../../interfaces/property/room/room-dto';
import { PropertyDto } from '../../interfaces/property/property-dto';
import { ReviewDto } from '../../interfaces/review/review-dto';

@Component({
  selector: 'app-property-details-page',
  imports: [
    DialogModule,
    AvailabilitySearchComponent,
    BookingProcessComponent,
    PropertyGalleryComponent,
    PropertyInfoComponent,
    AvailableRoomsListComponent,
    PropertyReviewsComponent,
  ],
  templateUrl: './property-details-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyDetailsPageComponent {
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly searchService: SearchService = inject(SearchService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly isReviewsVisible: WritableSignal<boolean> = signal<boolean>(true);

  public readonly id: InputSignalWithTransform<number, string | number> = input.required<
    number,
    string | number
  >({
    transform: (value: string | number): number => numberAttribute(value),
  });

  public readonly propertyResource: ResourceRef<PropertyDto | undefined> = resource({
    params: (): number => this.id(),
    loader: ({ params: id }): Promise<PropertyDto> =>
      firstValueFrom(this.propertyService.getProperty(id)),
  });

  public readonly reviewsResource: ResourceRef<ReviewDto[] | undefined> = resource({
    params: (): number => this.id(),
    loader: ({ params: id }): Promise<ReviewDto[]> =>
      firstValueFrom(this.propertyService.getReviews(id)),
  });

  public readonly roomsResource: ResourceRef<RoomDto[] | undefined> = resource({
    params: () => ({
      id: this.id(),
      dates: this.searchService.searchState().dates,
    }),
    loader: async ({ params }): Promise<RoomDto[]> => {
      const { id, dates } = params;
      if (dates && dates[0] && dates[1]) {
        return (await firstValueFrom(
          this.propertyService.getAvailableRooms(id, new Date(dates[0]), new Date(dates[1])),
        )) as RoomDto[];
      }

      return [];
    },
  });

  public readonly isBookingDialogVisible: WritableSignal<boolean> = signal<boolean>(false);
  public readonly selectedRoom: WritableSignal<RoomDto | null> = signal<RoomDto | null>(null);

  public readonly selectedDates: Signal<Date[]> = computed((): Date[] => {
    const dates: Date[] | null = this.searchService.searchState().dates;

    return dates && dates[0] && dates[1] ? [dates[0], dates[1]] : [];
  });

  public toggleReviews(): void {
    this.isReviewsVisible.update((isVisible) => !isVisible);
  }

  public initiateBooking(room: RoomDto): void {
    const dates: Date[] = this.selectedDates();

    if (dates.length < 2) {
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

  public onBookingCompleted(): void {
    this.isBookingDialogVisible.set(false);
  }
}
