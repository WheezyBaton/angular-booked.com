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
import { PropertySortComponent } from '../property-sort/property-sort.component';
import { SortOption } from '../../../../interfaces/shared/sort-option';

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
    PropertySortComponent,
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
  public readonly currentSort = signal<SortOption | null>(null);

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
    const sort = this.currentSort();

    if (sort) {
      items.sort((a, b) => {
        const aValue = a[sort.field];
        const bValue = b[sort.field];

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return (aValue - bValue) * sort.order;
        }

        return 0;
      });
    }

    const start = this.first();

    return items.slice(start, start + this.rows());
  });

  public constructor() {
    effect(() => {
      const properties = this.propertiesResource.value();
      if (properties !== undefined) {
        this.totalRecordsChange.emit(properties.length);
      }
    });
  }

  public handleSort(option: SortOption): void {
    this.currentSort.set(option);
  }

  public getPropertyImageUrl(property: PropertyDto): string {
    const mainPhoto = property.photoUrls[0];

    return mainPhoto
      ? `${environment.url}/uploads/${mainPhoto}`
      : 'https://placehold.co/600x400?text=Brak+Zdjecia';
  }
}
