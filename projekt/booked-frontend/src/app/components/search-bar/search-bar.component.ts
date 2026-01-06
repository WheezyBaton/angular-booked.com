import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePicker } from 'primeng/datepicker';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { AutoCompleteEvent } from '../../interfaces/auto-complete-event';
import { PersonCounterComponent } from './../person-counter/person-counter.component';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SearchHistoryService } from '../../services/search-history/search-history.service';
import { SearchCriteria } from '../../interfaces/search-criteria';

@Component({
  selector: 'app-search-bar',
  imports: [FormsModule, DatePicker, AutoCompleteModule, PersonCounterComponent, ButtonModule, InputTextModule],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
})
export class SearchBarComponent {
    private searchHistoryService = inject(SearchHistoryService);

    rangeDates: Date[] | undefined;
    items: (string | number)[] = [];
    locationValue: string | number | undefined;

    adults = 2;
    children = 0;
    rooms = 1;

    isPersonCounterVisible = false;

    get guestsSummary(): string {
        return `${this.adults} dorosłych, ${this.children} dzieci, ${this.rooms} pokój`;
    }

    togglePersonCounter() {
        this.isPersonCounterVisible = !this.isPersonCounterVisible;
    }

    search(event: AutoCompleteEvent) {
        const _items = [...Array(10).keys()];
        this.items = event.query ? [...Array(10).keys()].map((item) => event.query + '-' + item) : _items;
    }

    submitSearch() {
    if (!this.locationValue) return;

    const criteria: SearchCriteria = {
      location: typeof this.locationValue === 'string' ? this.locationValue : 'Nieznane',
      dates: this.rangeDates,
      guests: {
        adults: this.adults,
        children: this.children,
        rooms: this.rooms
      },
      timestamp: Date.now()
    };

    this.searchHistoryService.addToHistory(criteria);

    console.log('Zapisano wyszukiwanie!', criteria);
  }
}
