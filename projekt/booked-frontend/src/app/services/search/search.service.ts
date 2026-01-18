import { Injectable, signal, computed, WritableSignal, Signal } from '@angular/core';
import { SearchState } from '../../interfaces/shared/search-state';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private readonly INITIAL_STATE: SearchState = {
    dates: null,
    guests: 2,
    roomCount: 1,
    amenities: [],
    location: '',
  };

  private readonly searchStateSignal: WritableSignal<SearchState> = signal<SearchState>(
    this.INITIAL_STATE,
  );

  public readonly searchState: Signal<SearchState> = this.searchStateSignal.asReadonly();

  public readonly locationQuery: Signal<string> = computed(
    (): string => this.searchState().location ?? '',
  );

  public readonly dateRange: Signal<Date[] | null> = computed(
    (): Date[] | null => this.searchState().dates,
  );

  public readonly guestCount: Signal<number> = computed(
    (): number => this.searchState().guests,
  );

  public updateSearch(newState: Partial<SearchState>): void {
    this.searchStateSignal.update(
      (state: SearchState): SearchState => ({ ...state, ...newState }),
    );
  }

  public resetSearch(): void {
    this.searchStateSignal.set(this.INITIAL_STATE);
  }
}
