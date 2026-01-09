import { Component, inject, signal, computed, OnInit } from '@angular/core';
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
import { PropertyService } from '../../services/property/property.service';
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
export class SearchBarComponent implements OnInit {
  private searchHistoryService = inject(SearchHistoryService);
  private searchService = inject(SearchService);
  private propertyService = inject(PropertyService);
  private router = inject(Router);
  private datePipe = inject(DatePipe);

  minDate: Date = new Date();

  rangeDates = signal<Date[] | null>(null);
  items = signal<string[]>([]);
  private availableCities: string[] = [];

  locationValue = signal<string | undefined>(undefined);
  guests = signal(2);
  rooms = signal(1);
  isPersonCounterVisible = signal(false);

  guestsSummary = computed(() => {
    return `${this.guests()} gości, ${this.rooms()} pokój`;
  });

  ngOnInit() {
    this.propertyService.getCities().subscribe({
      next: (cities) => {
        this.availableCities = cities;
      },
      error: (err) => console.error('Nie udało się pobrać listy miast', err),
    });
  }

  togglePersonCounter() {
    this.isPersonCounterVisible.update((v) => !v);
  }

  search(event: AutoCompleteEvent) {
    const query = event.query.toLowerCase();
    const filtered = this.availableCities.filter((city) => city.toLowerCase().includes(query));
    this.items.set(filtered);
  }

  submitSearch() {
    const dates = this.rangeDates();
    const loc = this.locationValue();
    const locationStr = typeof loc === 'string' ? loc : undefined;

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

    this.router.navigate(['/properties'], { queryParams });
  }
}
