import { Component, inject, computed, input, output, effect, resource } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-property-list',
  imports: [RouterModule, ButtonModule, DataViewModule, TagModule, MessageModule, SlicePipe],
  templateUrl: './property-list.component.html',
  styleUrl: './property-list.component.scss',
})
export class PropertyListComponent {
  private propertyService = inject(PropertyService);
  private searchService = inject(SearchService);

  first = input<number>(0);
  rows = input<number>(10);
  totalRecordsChange = output<number>();

  propertiesResource = resource({
    params: () => this.searchService.searchState(),

    loader: async ({ params: state }) => {
      const start = state.dates?.[0];
      const end = state.dates?.[1];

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

  paginatedProperties = computed(() => {
    const allItems = this.propertiesResource.value() || [];
    const start = this.first();
    const end = start + this.rows();
    return allItems.slice(start, end);
  });

  constructor() {
    effect(() => {
      if (this.propertiesResource.hasValue()) {
        const count = this.propertiesResource.value()?.length || 0;
        this.totalRecordsChange.emit(count);
      }
    });
  }
}
