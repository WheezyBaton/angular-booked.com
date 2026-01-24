import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SearchService } from '../../../../services/search/search.service';
import { PersonCounterComponent } from '../../../shared/ui/person-counter/person-counter.component';

@Component({
  selector: 'app-availability-search',
  imports: [FormsModule, DatePicker, ButtonModule, InputTextModule, PersonCounterComponent],
  templateUrl: './availability-search.component.html',
  styleUrl: './availability-search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvailabilitySearchComponent {
  private readonly searchService = inject(SearchService);

  public readonly isCompact = input<boolean>(false);

  protected readonly rangeDates = linkedSignal<Date[] | null>(
    () => this.searchService.searchState().dates || null,
  );

  protected readonly guests = linkedSignal<number>(() => this.searchService.searchState().guests);

  protected readonly rooms = linkedSignal<number>(() => this.searchService.searchState().roomCount);

  protected readonly minDate: Date = new Date();
  protected readonly isPersonCounterVisible = signal(false);

  protected readonly guestsSummary = computed<string>(
    () => `${this.guests()} gości, ${this.rooms()} pokój`,
  );

  protected togglePersonCounter(): void {
    this.isPersonCounterVisible.update((isVisible) => !isVisible);
  }

  protected updateSearch(): void {
    this.searchService.updateSearch({
      dates: this.rangeDates(),
      guests: this.guests(),
      roomCount: this.rooms(),
    });
  }
}
