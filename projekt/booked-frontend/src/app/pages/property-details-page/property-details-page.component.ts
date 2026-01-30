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
import { AuthService } from '../../services/auth/auth.service';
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
import { BaseRoom } from '../../interfaces/property/room/base-room';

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
  styleUrl: './property-details-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyDetailsPageComponent {
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly searchService: SearchService = inject(SearchService);
  private readonly messageService: MessageService = inject(MessageService);
  protected readonly authService: AuthService = inject(AuthService);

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

  public readonly roomsResource: ResourceRef<RoomDto[] | undefined> = resource({
    params: () => ({
      id: this.id(),
      dates: this.searchService.searchState().dates,
    }),
    loader: async ({ params }): Promise<RoomDto[]> => {
      const { id, dates } = params;
      if (dates && dates[0] && dates[1]) {
        const baseRooms: BaseRoom[] = await firstValueFrom(
          this.propertyService.getAvailableRooms(id, new Date(dates[0]), new Date(dates[1])),
        );

        return baseRooms.map((room: BaseRoom): RoomDto => {
          const raw = room as unknown;
          let roomId = 0;

          if (typeof raw === 'object' && raw !== null && 'id' in raw) {
            const withId = raw as { id: unknown };
            if (typeof withId.id === 'number') {
              roomId = withId.id;
            }
          }

          return {
            ...room,
            id: roomId,
          };
        });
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
