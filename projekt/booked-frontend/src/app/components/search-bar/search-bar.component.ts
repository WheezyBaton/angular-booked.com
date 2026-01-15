import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  ChangeDetectionStrategy,
  WritableSignal,
  Signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Router, Params } from '@angular/router';
import { DatePicker } from 'primeng/datepicker';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { AutoCompleteEvent } from '../../interfaces/auto-complete-event';
import { SearchState } from '../../interfaces/search-state';
import { PersonCounterComponent } from './../person-counter/person-counter.component';
import { SearchHistoryService } from '../../services/search-history/search-history.service';
import { SearchService } from '../../services/search/search.service';
import { PropertyService } from '../../services/property/property.service';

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
  providers: [DatePipe],
})
export class SearchBarComponent implements OnInit {
  private readonly searchHistoryService: SearchHistoryService = inject(SearchHistoryService);
  private readonly searchService: SearchService = inject(SearchService);
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly router: Router = inject(Router);
  private readonly datePipe: DatePipe = inject(DatePipe);

  public readonly minDate: Date = new Date();

  public readonly rangeDates: WritableSignal<Date[] | null> = signal<Date[] | null>(null);
  public readonly items: WritableSignal<string[]> = signal<string[]>([]);
  private availableCities: string[] = [];

  public readonly locationValue: WritableSignal<string | undefined> = signal<string | undefined>(
    undefined,
  );
  public readonly guests: WritableSignal<number> = signal<number>(2);
  public readonly rooms: WritableSignal<number> = signal<number>(1);
  public readonly isPersonCounterVisible: WritableSignal<boolean> = signal<boolean>(false);

  public readonly guestsSummary: Signal<string> = computed((): string => {
    return `${this.guests()} gości, ${this.rooms()} pokój`;
  });

  public ngOnInit(): void {
    this.propertyService.getCities().subscribe({
      next: (cities: string[]): void => {
        this.availableCities = cities;
      },
      error: (err: unknown): void => console.error('Nie udało się pobrać listy miast', err),
    });
  }

  public togglePersonCounter(): void {
    this.isPersonCounterVisible.update((v: boolean): boolean => !v);
  }

  public search(event: AutoCompleteEvent): void {
    const query: string = event.query.toLowerCase();
    const filtered: string[] = this.availableCities.filter((city: string): boolean =>
      city.toLowerCase().includes(query),
    );
    this.items.set(filtered);
  }

  public submitSearch(): void {
    const dates: Date[] | null = this.rangeDates();
    const loc: string | undefined = this.locationValue();
    const locationStr: string | undefined = typeof loc === 'string' ? loc : undefined;

    const searchState: SearchState = {
      location: locationStr,
      dates: dates,
      guests: this.guests(),
      rooms: this.rooms(),
      amenities: [],
    };

    this.searchService.updateSearch(searchState);
    this.searchHistoryService.addToHistory(searchState);

    const queryParams: Params = {
      city: locationStr || null,
      guests: this.guests(),
      rooms: this.rooms(),
    };

    if (dates && dates[0]) {
      queryParams['start'] = this.datePipe.transform(dates[0], 'yyyy-MM-dd');
    }

    if (dates && dates[1]) {
      queryParams['end'] = this.datePipe.transform(dates[1], 'yyyy-MM-dd');
    }

    void this.router.navigate(['/properties'], { queryParams });
  }
}
