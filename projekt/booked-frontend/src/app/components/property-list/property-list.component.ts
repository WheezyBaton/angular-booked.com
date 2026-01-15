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
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { SearchState } from '../../interfaces/search-state';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-property-list',
  imports: [RouterModule, ButtonModule, DataViewModule, TagModule, MessageModule, NgOptimizedImage],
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

  public readonly propertiesResource: ResourceRef<PropertyDto[] | undefined> = resource({
    params: (): SearchState => this.searchService.searchState(),

    loader: async ({ params: state }): Promise<PropertyDto[]> => {
      const start: Date | undefined = state.dates?.[0];
      const end: Date | undefined = state.dates?.[1];

      return await firstValueFrom(
        this.propertyService.searchProperties(
          state.location,
          start,
          end,
          state.amenities,
          state.guests,
          state.rooms,
        ),
      );
    },
  });

  public readonly paginatedProperties: Signal<PropertyDto[]> = computed((): PropertyDto[] => {
    const allItems: PropertyDto[] = this.propertiesResource.value() || [];
    const start: number = this.first();
    const end: number = start + this.rows();

    return allItems.slice(start, end);
  });

  public constructor() {
    effect((): void => {
      if (this.propertiesResource.hasValue()) {
        const count: number = this.propertiesResource.value().length;
        this.totalRecordsChange.emit(count);
      }
    });
  }
}
