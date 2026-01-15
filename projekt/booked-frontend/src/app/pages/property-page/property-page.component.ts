import {
  Component,
  inject,
  input,
  numberAttribute,
  effect,
  signal,
  ChangeDetectionStrategy,
  InputSignal,
  InputSignalWithTransform,
  WritableSignal,
} from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyPageComponent {
  private readonly searchService: SearchService = inject(SearchService);

  public readonly city: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public readonly location: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public readonly start: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public readonly end: InputSignal<string | undefined> = input<string | undefined>(undefined);

  public readonly guests: InputSignalWithTransform<number, string | number> = input<
    number,
    string | number
  >(2, {
    transform: numberAttribute,
  });

  public readonly rooms: InputSignalWithTransform<number, string | number> = input<
    number,
    string | number
  >(1, {
    transform: numberAttribute,
  });

  public readonly amenities: InputSignal<string | string[] | undefined> = input<
    string | string[] | undefined
  >(undefined);

  public readonly first: WritableSignal<number> = signal(0);
  public readonly rows: WritableSignal<number> = signal(10);
  public readonly totalRecords: WritableSignal<number> = signal(0);

  public readonly items: MenuItem[] = [{ label: 'Oferty' }];
  public readonly home: MenuItem = { icon: 'pi pi-home', routerLink: '/' };

  public constructor() {
    effect((): void => {
      let dates: Date[] | undefined = undefined;
      const startStr: string | undefined = this.start();
      const endStr: string | undefined = this.end();

      if (startStr) {
        const start: Date = new Date(startStr);
        const end: Date = endStr ? new Date(endStr) : start;
        dates = [start, end];
      }

      const rawAmenities: string | string[] | undefined = this.amenities();
      let amenitiesArr: string[] = [];

      if (Array.isArray(rawAmenities)) {
        amenitiesArr = rawAmenities;
      } else if (rawAmenities) {
        amenitiesArr = [rawAmenities];
      }

      this.searchService.updateSearch({
        location: this.city() || this.location() || '',
        guests: this.guests(),
        rooms: this.rooms(),
        dates: dates,
        amenities: amenitiesArr,
      });

      this.first.set(0);
    });
  }

  public onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 10);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  public onTotalRecordsChange(count: number): void {
    this.totalRecords.set(count);
  }
}
