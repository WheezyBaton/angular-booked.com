import { Injectable, signal } from '@angular/core';
import { SearchState } from '../../interfaces/search-state';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private initialState: SearchState = {
    dates: null,
    adults: 2,
    children: 0,
    rooms: 1,
    amenities: [],
    location: '',
  };

  searchState = signal<SearchState>(this.initialState);

  updateSearch(newState: Partial<SearchState>) {
    this.searchState.update((state) => ({ ...state, ...newState }));
  }
}
