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
import { TooltipModule } from 'primeng/tooltip';
import { SearchService } from '../../../../services/search/search.service';
import { PersonCounterComponent } from '../../../shared/ui/person-counter/person-counter.component';

@Component({
  selector: 'app-availability-search',
  imports: [
    FormsModule,
    DatePicker,
    ButtonModule,
    InputTextModule,
    PersonCounterComponent,
    TooltipModule,
  ],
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

  protected readonly isSearchDisabled = computed(() => {
    const dates = this.rangeDates();

    return !dates || dates.length < 2 || !dates[0] || !dates[1];
  });

  protected togglePersonCounter(): void {
    this.isPersonCounterVisible.update((isVisible) => !isVisible);
  }

  protected updateSearch(): void {
    if (this.isSearchDisabled()) {
      return;
    }

    this.searchService.updateSearch({
      dates: this.rangeDates(),
      guests: this.guests(),
      roomCount: this.rooms(),
    });
  }
}
