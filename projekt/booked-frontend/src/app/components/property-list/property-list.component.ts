import { Component, inject, computed, input, output, effect, resource } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [RouterModule, ButtonModule, DataViewModule, TagModule],
  templateUrl: './property-list.component.html',
  styleUrl: './property-list.component.scss',
})
export class PropertyListComponent {
  private propertyService = inject(PropertyService);
  private searchService = inject(SearchService);

  // --- INPUTS & OUTPUTS ---
  first = input<number>(0);
  rows = input<number>(10);
  totalRecordsChange = output<number>();

  // --- RESOURCE API ---
  // Zgodnie z dokumentacją: używamy 'params' do definicji zależności reaktywnej.
  propertiesResource = resource({
    // Definiujemy, co ma triggerować przeładowanie (nasz searchState)
    params: () => this.searchService.searchState(),

    // Loader otrzymuje aktualną wartość 'params'
    loader: async ({ params: state }) => {
      const start = state.dates?.[0];
      const end = state.dates?.[1];

      // Resource oczekuje Promise, więc konwertujemy Observable z serwisu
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

  // --- PAGINATION ---
  // propertiesResource.value() zwraca undefined w stanie loading/error,
  // więc używamy operatora || [] dla bezpieczeństwa.
  paginatedProperties = computed(() => {
    const allItems = this.propertiesResource.value() || [];
    const start = this.first();
    const end = start + this.rows();
    return allItems.slice(start, end);
  });

  // --- EFFECTS ---
  constructor() {
    effect(() => {
      // Sprawdzamy hasValue(), aby uniknąć błędów przy ładowaniu
      if (this.propertiesResource.hasValue()) {
        const count = this.propertiesResource.value()?.length || 0;
        this.totalRecordsChange.emit(count);
      }
    });
  }
}
