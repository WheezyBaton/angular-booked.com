import { Component, inject, OnInit, signal, effect, input, model } from '@angular/core';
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
export class AvailabilitySearchComponent implements OnInit {
  private searchService = inject(SearchService);

  isCompact = input(false);

  rangeDates = model<Date[] | null>(null);
  guests = model(2);
  rooms = model(1);

  minDate: Date = new Date();
  isPersonCounterVisible = signal(false);

  constructor() {
    effect(
      () => {
        const state = this.searchService.searchState();

        if (state.dates && (!this.rangeDates() || this.rangeDates()?.length === 0)) {
          this.rangeDates.set(state.dates);
        }

        if (state.guests !== this.guests()) this.guests.set(state.guests);
        if (state.rooms !== this.rooms()) this.rooms.set(state.rooms);
      },
      { allowSignalWrites: true },
    );
  }

  ngOnInit() {
    const state = this.searchService.searchState();
    if (!this.rangeDates()) this.rangeDates.set(state.dates);
    this.guests.set(state.guests);
    this.rooms.set(state.rooms);
  }

  get guestsSummary(): string {
    return `${this.guests()} gości, ${this.rooms()} pokój`;
  }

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
