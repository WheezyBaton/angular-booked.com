import { Injectable, signal, WritableSignal } from '@angular/core';
import { SearchState } from '../../interfaces/search-state';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private readonly initialState: SearchState = {
    dates: null,
    guests: 2,
    rooms: 1,
    amenities: [],
    location: '',
  };

  public readonly searchState: WritableSignal<SearchState> = signal<SearchState>(this.initialState);

  public updateSearch(newState: Partial<SearchState>): void {
    this.searchState.update((state: SearchState) => ({ ...state, ...newState }));
  }
}
