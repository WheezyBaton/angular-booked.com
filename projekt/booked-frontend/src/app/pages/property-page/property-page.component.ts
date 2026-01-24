import {
  Component,
  inject,
  input,
  numberAttribute,
  effect,
  signal,
  ChangeDetectionStrategy,
  WritableSignal,
} from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { MenuItem } from 'primeng/api';
import { Breadcrumb } from 'primeng/breadcrumb';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { PropertyListComponent } from '../../components/properties/list/property-list/property-list.component';
import { PropertyFilterComponent } from '../../components/properties/list/property-filter/property-filter.component';
import { SearchService } from '../../services/search/search.service';

@Component({
  selector: 'app-property-page',
  imports: [Breadcrumb, PropertyListComponent, PropertyFilterComponent, PaginatorModule],
  templateUrl: './property-page.component.html',
  styleUrl: './property-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyPageComponent {
  private readonly searchService = inject(SearchService);
  private readonly viewportScroller = inject(ViewportScroller);

  public readonly city = input<string>();
  public readonly location = input<string>();
  public readonly start = input<string>();
  public readonly end = input<string>();
  public readonly amenities = input<string | string[]>();

  public readonly guests = input(2, { transform: numberAttribute });
  public readonly rooms = input(1, { transform: numberAttribute });

  public readonly first: WritableSignal<number> = signal(0);
  public readonly rows: WritableSignal<number> = signal(10);
  public readonly totalRecords: WritableSignal<number> = signal(0);

  public readonly items: MenuItem[] = [{ label: 'Oferty' }];
  public readonly home: MenuItem = { icon: 'pi pi-home', routerLink: '/' };

  public constructor() {
    effect(() => {
      this.syncSearchState();
    });
  }

  public onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 10);

    this.viewportScroller.scrollToPosition([0, 0]);
  }

  public onTotalRecordsChange(count: number): void {
    this.totalRecords.set(count);
  }

  private syncSearchState(): void {
    const dates = this.parseDates(this.start(), this.end());
    const amenitiesArr = this.parseAmenities(this.amenities());
    const locationQuery = this.city() || this.location() || '';

    this.first.set(0);

    this.searchService.updateSearch({
      location: locationQuery,
      guests: this.guests(),
      roomCount: this.rooms(),
      dates: dates,
      amenities: amenitiesArr,
    });
  }

  private parseDates(startStr?: string, endStr?: string): Date[] | undefined {
    if (!startStr) return undefined;

    const start = new Date(startStr);
    const end = endStr ? new Date(endStr) : start;

    return [start, end];
  }

  private parseAmenities(raw?: string | string[]): string[] {
    if (Array.isArray(raw)) return raw;
    if (raw) return [raw];

    return [];
  }
}
