import { Component, inject, input, numberAttribute, effect, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Breadcrumb } from 'primeng/breadcrumb';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { PropertyListComponent } from '../../components/property-list/property-list.component';
import { PropertyFilterComponent } from '../../components/property-filter/property-filter.component';
import { SearchService } from '../../services/search/search.service';

@Component({
  selector: 'app-property-page',
  imports: [Breadcrumb, PropertyListComponent, PropertyFilterComponent, PaginatorModule],
  templateUrl: './property-page.component.html',
  styleUrl: './property-page.component.scss',
})
export class PropertyPageComponent {
  private searchService = inject(SearchService);

  city = input<string | undefined>(undefined);
  location = input<string | undefined>(undefined);
  start = input<string | undefined>(undefined);
  end = input<string | undefined>(undefined);

  guests = input(2, { transform: numberAttribute });
  rooms = input(1, { transform: numberAttribute });

  amenities = input<string | string[] | undefined>(undefined);

  first = signal(0);
  rows = signal(10);
  totalRecords = signal(0);

  items: MenuItem[] = [{ label: 'Oferty' }];
  home: MenuItem = { icon: 'pi pi-home', routerLink: '/' };

  constructor() {
    effect(() => {
      let dates: Date[] | undefined = undefined;
      const startStr = this.start();
      const endStr = this.end();

      if (startStr) {
        const start = new Date(startStr);
        const end = endStr ? new Date(endStr) : start;
        dates = [start, end];
      }

      const rawAmenities = this.amenities();
      const amenitiesArr = Array.isArray(rawAmenities)
        ? rawAmenities
        : rawAmenities
          ? [rawAmenities]
          : [];

      this.searchService.updateSearch({
        location: this.city() || this.location() || '',
        guests: this.guests(),
        rooms: this.rooms(),
        dates: dates,
        amenities: amenitiesArr as string[],
      });

      this.first.set(0);
    });
  }

  onPageChange(event: PaginatorState) {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 10);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onTotalRecordsChange(count: number) {
    this.totalRecords.set(count);
  }
}
