import {
  Component,
  inject,
  linkedSignal,
  computed,
  input,
  signal,
  ChangeDetectionStrategy,
  Signal,
  WritableSignal,
  InputSignal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePicker } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SearchService } from '../../services/search/search.service';
import { PersonCounterComponent } from '../person-counter/person-counter.component';

@Component({
  selector: 'app-availability-search',
  imports: [FormsModule, DatePicker, ButtonModule, InputTextModule, PersonCounterComponent],
  templateUrl: './availability-search.component.html',
  styleUrl: './availability-search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvailabilitySearchComponent {
  private readonly searchService: SearchService = inject(SearchService);

  public readonly isCompact: InputSignal<boolean> = input<boolean>(false);

  public readonly rangeDates: WritableSignal<Date[] | null> = linkedSignal(
    () => this.searchService.searchState().dates || null,
  );
  public readonly guests: WritableSignal<number> = linkedSignal(
    () => this.searchService.searchState().guests,
  );
  public readonly rooms: WritableSignal<number> = linkedSignal(
    () => this.searchService.searchState().rooms,
  );

  public readonly minDate: Date = new Date();
  public readonly isPersonCounterVisible: WritableSignal<boolean> = signal(false);

  public readonly guestsSummary: Signal<string> = computed(
    () => `${this.guests()} gości, ${this.rooms()} pokój`,
  );

  public togglePersonCounter(): void {
    this.isPersonCounterVisible.update((v: boolean) => !v);
  }

  public updateSearch(): void {
    this.searchService.updateSearch({
      dates: this.rangeDates(),
      guests: this.guests(),
      rooms: this.rooms(),
    });
  }
}
