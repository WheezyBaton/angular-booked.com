import { CurrencyPipe, DecimalPipe, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  WritableSignal,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { Observable, switchMap } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { PropertyDto } from '../../../../interfaces/property/property-dto';
import { SortOption } from '../../../../interfaces/shared/sort-option';
import { PropertyService } from '../../../../services/property/property.service';
import { SearchService } from '../../../../services/search/search.service';
import { sortData } from '../../../../shared/utils/sort.utils';
import { SortSelectorComponent } from '../../../shared/ui/sort-selector/sort-selector.component';

@Component({
  selector: 'app-property-list',
  imports: [
    RouterModule,
    NgOptimizedImage,
    ButtonModule,
    TagModule,
    MessageModule,
    CurrencyPipe,
    DecimalPipe,
    SortSelectorComponent,
  ],
  templateUrl: './property-list.component.html',
  styleUrl: './property-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyListComponent {
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly searchService: SearchService = inject(SearchService);

  public readonly first: InputSignal<number> = input<number>(0);
  public readonly rows: InputSignal<number> = input<number>(10);
  public readonly totalRecordsChange: OutputEmitterRef<number> = output<number>();

  protected readonly currentSort: WritableSignal<SortOption<PropertyDto> | null> = signal(null);

  protected readonly sortOptions: SortOption<PropertyDto>[] = [
    { label: 'Cena: od najniższej', value: 'minPrice_asc', field: 'minPrice', order: 1 },
    { label: 'Cena: od najwyższej', value: 'maxPrice_desc', field: 'maxPrice', order: -1 },
    {
      label: 'Średnia ocen: malejąco',
      value: 'averageRating_desc',
      field: 'averageRating',
      order: -1,
    },
    {
      label: 'Średnia ocen: rosnąco',
      value: 'averageRating_asc',
      field: 'averageRating',
      order: 1,
    },
    { label: 'Liczba zdjęć: malejąco', value: 'photoCount_desc', field: 'photoCount', order: -1 },
    { label: 'Liczba zdjęć: rosnąco', value: 'photoCount_asc', field: 'photoCount', order: 1 },
    {
      label: 'Liczba opinii: malejąco',
      value: 'reviewCount_desc',
      field: 'reviewCount',
      order: -1,
    },
    { label: 'Liczba opinii: rosnąco', value: 'reviewCount_asc', field: 'reviewCount', order: 1 },
  ];

  public readonly propertiesResource: Signal<PropertyDto[] | undefined> = toSignal(
    toObservable(computed(() => this.searchService.searchState())).pipe(
      switchMap((state): Observable<PropertyDto[]> => {
        const { location, dates, amenities, guests, roomCount, minPrice, maxPrice } = state;
        const [start, end] = dates || [];

        return this.propertyService.searchProperties(
          location,
          start,
          end,
          amenities,
          guests,
          roomCount,
          minPrice,
          maxPrice,
        );
      }),
    ),
    { initialValue: undefined },
  );

  public readonly paginatedProperties: Signal<PropertyDto[]> = computed((): PropertyDto[] => {
    const items: PropertyDto[] = [...(this.propertiesResource() ?? [])];
    const sortedItems: PropertyDto[] = sortData(items, this.currentSort());
    const start: number = this.first();

    return sortedItems.slice(start, start + this.rows());
  });

  public constructor() {
    effect((): void => {
      const properties: PropertyDto[] | undefined = this.propertiesResource();

      if (properties !== undefined) {
        this.totalRecordsChange.emit(properties.length);
      }
    });
  }

  public getPropertyImageUrl(property: PropertyDto): string {
    const mainPhoto: string | undefined = property.photoUrls[0];

    return mainPhoto
      ? `${environment.url}/uploads/${mainPhoto}`
      : 'https://placehold.co/600x400?text=Brak+Zdjecia';
  }
}
