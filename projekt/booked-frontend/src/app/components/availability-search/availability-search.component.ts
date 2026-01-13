import { Component, inject, linkedSignal, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatePicker } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SearchService } from '../../services/search/search.service';
import { PersonCounterComponent } from '../person-counter/person-counter.component';

@Component({
  selector: 'app-availability-search',
  imports: [
    CommonModule,
    FormsModule,
    DatePicker,
    ButtonModule,
    InputTextModule,
    PersonCounterComponent,
  ],
  templateUrl: './availability-search.component.html',
  styleUrl: './availability-search.component.scss',
})
export class AvailabilitySearchComponent {
  private searchService = inject(SearchService);

  isCompact = input(false);

  rangeDates = linkedSignal(() => this.searchService.searchState().dates || null);
  guests = linkedSignal(() => this.searchService.searchState().guests);
  rooms = linkedSignal(() => this.searchService.searchState().rooms);

  minDate = new Date();
  isPersonCounterVisible = signal(false);

  guestsSummary = computed(() =>
    `${this.guests()} gości, ${this.rooms()} pokój`
  );

  togglePersonCounter() {
    this.isPersonCounterVisible.update((v) => !v);
  }

  updateSearch() {
    this.searchService.updateSearch({
      dates: this.rangeDates(),
      guests: this.guests(),
      rooms: this.rooms(),
    });
  }
}
