import {
  Component,
  inject,
  computed,
  input,
  output,
  effect,
  resource,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
  ResourceRef,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { NgOptimizedImage, CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { firstValueFrom } from 'rxjs';
import { PropertyService } from '../../../../services/property/property.service';
import { SearchService } from '../../../../services/search/search.service';
import { PropertyDto } from '../../../../interfaces/property/property-dto';
import { environment } from '../../../../../environments/environment';
import { SortOption } from '../../../../interfaces/shared/sort-option';
import { SortSelectorComponent } from '../../../shared/ui/sort-selector/sort-selector.component';
import { sortData } from '../../../../shared/utils/sort.utils';

@Component({
  selector: 'app-property-list',
  imports: [
    RouterModule,
    NgOptimizedImage,
    ButtonModule,
    DataViewModule,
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
  private readonly propertyService = inject(PropertyService);
  private readonly searchService = inject(SearchService);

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

  public readonly propertiesResource: ResourceRef<PropertyDto[] | undefined> = resource({
    params: () => this.searchService.searchState(),
    loader: async ({ params: state }) => {
      const { location, dates, amenities, guests, roomCount, minPrice, maxPrice } = state;
      const [start, end] = dates || [];

      return firstValueFrom(
        this.propertyService.searchProperties(
          location,
          start,
          end,
          amenities,
          guests,
          roomCount,
          minPrice,
          maxPrice,
        ),
      );
    },
  });

  public readonly paginatedProperties: Signal<PropertyDto[]> = computed(() => {
    const items = [...(this.propertiesResource.value() ?? [])];
    const sortedItems = sortData(items, this.currentSort());

    const start = this.first();

    return sortedItems.slice(start, start + this.rows());
  });

  public constructor() {
    effect(() => {
      const properties = this.propertiesResource.value();
      if (properties !== undefined) {
        this.totalRecordsChange.emit(properties.length);
      }
    });
  }

  public getPropertyImageUrl(property: PropertyDto): string {
    const mainPhoto = property.photoUrls[0];

    return mainPhoto
      ? `${environment.url}/uploads/${mainPhoto}`
      : 'https://placehold.co/600x400?text=Brak+Zdjecia';
  }
}
