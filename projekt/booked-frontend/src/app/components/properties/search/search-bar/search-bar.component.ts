import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AutoCompleteCompleteEvent, AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SearchState } from '../../../../interfaces/shared/search-state';
import { PropertyService } from '../../../../services/property/property.service';
import { SearchHistoryService } from '../../../../services/search-history/search-history.service';
import { SearchService } from '../../../../services/search/search.service';
import { PersonCounterComponent } from '../../../shared/ui/person-counter/person-counter.component';

@Component({
  selector: 'app-search-bar',
  imports: [
    FormsModule,
    DatePicker,
    AutoCompleteModule,
    PersonCounterComponent,
    ButtonModule,
    InputTextModule,
  ],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchBarComponent {
  private readonly searchHistoryService: SearchHistoryService = inject(SearchHistoryService);
  private readonly searchService: SearchService = inject(SearchService);
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly router: Router = inject(Router);
  private readonly datePipe: DatePipe = inject(DatePipe);

  public readonly minDate: Date = new Date();

  public readonly rangeDates: WritableSignal<Date[] | null> = signal<Date[] | null>(null);
  public readonly locationValue: WritableSignal<string | undefined> = signal<string | undefined>(
    undefined,
  );
  public readonly guests: WritableSignal<number> = signal<number>(2);
  public readonly rooms: WritableSignal<number> = signal<number>(1);
  public readonly isPersonCounterVisible: WritableSignal<boolean> = signal<boolean>(false);
  public readonly items: WritableSignal<string[]> = signal<string[]>([]);

  private readonly availableCities: Signal<string[]> = toSignal(this.propertyService.getCities(), {
    initialValue: [],
  });

  public readonly guestsSummary: Signal<string> = computed(
    () => `${this.guests()} gości, ${this.rooms()} pokój`,
  );

  public togglePersonCounter(): void {
    this.isPersonCounterVisible.update((v) => !v);
  }

  public search(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    const filtered = this.availableCities().filter((city) => city.toLowerCase().includes(query));
    this.items.set(filtered);
  }

  public submitSearch(): void {
    const dates = this.rangeDates();
    const locationStr = this.locationValue() || undefined;

    const searchState: SearchState = {
      location: locationStr,
      dates: dates,
      guests: this.guests(),
      roomCount: this.rooms(),
      amenities: [],
    };

    this.searchService.updateSearch(searchState);
    this.searchHistoryService.addToHistory(searchState);

    const queryParams: Record<string, string | number | undefined> = {
      city: locationStr,
      guests: this.guests(),
      rooms: this.rooms(),
    };

    if (dates?.[0]) {
      queryParams['start'] = this.datePipe.transform(dates[0], 'yyyy-MM-dd') ?? undefined;
    }

    if (dates?.[1]) {
      queryParams['end'] = this.datePipe.transform(dates[1], 'yyyy-MM-dd') ?? undefined;
    }

    void this.router.navigate(['/properties'], { queryParams });
  }
}
