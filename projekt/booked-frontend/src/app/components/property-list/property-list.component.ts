import { Component, inject, computed, input, output, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, map, startWith, catchError, of } from 'rxjs';
import { PropertyDto } from '../../interfaces/dtos/property-dto';

@Component({
  selector: 'app-property-list',
  imports: [CommonModule, RouterModule, ButtonModule, DataViewModule, TagModule],
  templateUrl: './property-list.component.html',
  styleUrl: './property-list.component.scss',
})
export class PropertyListComponent {
  private propertyService = inject(PropertyService);
  private searchService = inject(SearchService);

  first = input<number>(0);
  rows = input<number>(10);

  totalRecordsChange = output<number>();

  private propertiesState$ = toObservable(this.searchService.searchState).pipe(
    switchMap((state) => {
      const start = state.dates?.[0];
      const end = state.dates?.[1];

      return this.propertyService
        .searchProperties(state.location, start, end, state.amenities, state.guests, state.rooms)
        .pipe(
          map((data) => ({ value: data, isLoading: false, error: null })),
          startWith({ value: [] as PropertyDto[], isLoading: true, error: null }),
          catchError((err) => of({ value: [] as PropertyDto[], isLoading: false, error: err })),
        );
    }),
  );

  private state = toSignal(this.propertiesState$, {
    initialValue: { value: [] as PropertyDto[], isLoading: true, error: null },
  });

  propertiesResource = {
    value: computed(() => this.state().value),
    isLoading: computed(() => this.state().isLoading),
    error: computed(() => this.state().error),
  };

  paginatedProperties = computed(() => {
    const allItems = this.propertiesResource.value() || [];
    const start = this.first();
    const end = start + this.rows();
    return allItems.slice(start, end);
  });

  constructor() {
    effect(() => {
      const allItems = this.propertiesResource.value();
      if (allItems !== undefined) {
        this.totalRecordsChange.emit(allItems.length);
      }
    });
  }
}
