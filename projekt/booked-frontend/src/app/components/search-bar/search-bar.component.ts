import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePicker } from 'primeng/datepicker';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { AutoCompleteEvent } from '../../interfaces/auto-complete-event';
import { PersonCounterComponent } from './../person-counter/person-counter.component';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SearchHistoryService } from '../../services/search-history/search-history.service';
import { SearchState } from '../../interfaces/search-state';
import { SearchService } from '../../services/search/search.service';
import { DatePipe } from '@angular/common';
import { Router, Params } from '@angular/router';

@Component({
  selector: 'app-search-bar',
  providers: [DatePipe],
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
})
export class SearchBarComponent {
  private searchHistoryService = inject(SearchHistoryService);
  private searchService = inject(SearchService);
  private router = inject(Router);
  private datePipe = inject(DatePipe);

  rangeDates = signal<Date[] | null>(null);
  items = signal<(string | number)[]>([]);
  locationValue = signal<string | number | undefined>(undefined);

  adults = signal(2);
  children = signal(0);
  rooms = signal(1);

  isPersonCounterVisible = signal(false);

  guestsSummary = computed(() => {
    return `${this.adults()} dorosłych, ${this.children()} dzieci, ${this.rooms()} pokój`;
  });

  togglePersonCounter() {
    this.isPersonCounterVisible.update((v) => !v);
  }

  search(event: AutoCompleteEvent) {
    const _items = [...Array(10).keys()];
    const suggestions = event.query
      ? [...Array(10).keys()].map((item) => event.query + '-' + item)
      : _items;

    this.items.set(suggestions);
  }

  submitSearch() {
    const dates = this.rangeDates();
    const loc = this.locationValue();
    const locationStr = typeof loc === 'string' ? loc : undefined;

    const searchState: SearchState = {
      location: locationStr,
      dates: dates,
      adults: this.adults(),
      children: this.children(),
      rooms: this.rooms(),
      amenities: [],
    };

    this.searchService.updateSearch(searchState);

    this.searchHistoryService.addToHistory(searchState);

    const queryParams: Params = {
      location: locationStr || null,
      adults: this.adults(),
      children: this.children(),
      rooms: this.rooms(),
    };

    if (dates && dates[0]) {
      queryParams['start'] = this.datePipe.transform(dates[0], 'yyyy-MM-dd');
    }

    if (dates && dates[1]) {
      queryParams['end'] = this.datePipe.transform(dates[1], 'yyyy-MM-dd');
    }

    this.router.navigate(['/properties'], { queryParams });
  }
}
