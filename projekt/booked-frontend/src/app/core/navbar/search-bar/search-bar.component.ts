import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePicker } from 'primeng/datepicker';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { AutoCompleteCompleteEvent } from '../../../interfaces/auto-complete-complete-event';
import { PersonCounterComponent } from './person-counter/person-counter.component';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-search-bar',
  imports: [FormsModule, DatePicker, AutoCompleteModule, PersonCounterComponent, ButtonModule, InputTextModule],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
})
export class SearchBarComponent {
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

    search(event: AutoCompleteCompleteEvent) {
        const _items = [...Array(10).keys()];
        this.items = event.query ? [...Array(10).keys()].map((item) => event.query + '-' + item) : _items;
    }
}
