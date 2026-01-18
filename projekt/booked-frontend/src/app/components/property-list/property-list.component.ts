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
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { firstValueFrom } from 'rxjs';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { PropertyDto } from '../../interfaces/property/property-dto';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-property-list',
  imports: [
    RouterModule,
    NgOptimizedImage,
    ButtonModule,
    DataViewModule,
    TagModule,
    MessageModule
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

  public readonly propertiesResource: ResourceRef<PropertyDto[] | undefined> = resource({
    params: () => this.searchService.searchState(),
    loader: async ({ params: state }) => {
      const { location, dates, amenities, guests, roomCount } = state;
      const [start, end] = dates || [];

      return firstValueFrom(
        this.propertyService.searchProperties(location, start, end, amenities, guests, roomCount)
      );
    },
  });

  public readonly paginatedProperties: Signal<PropertyDto[]> = computed(() => {
    const allItems = this.propertiesResource.value() ?? [];
    const start = this.first();
    const end = start + this.rows();

    return allItems.slice(start, end);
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

    return mainPhoto ? `${environment.url}${mainPhoto}` : 'https://placehold.co/600x400?text=Brak+Zdjecia';
  }
}
