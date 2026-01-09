import { Injectable } from '@angular/core';
import { SearchState } from '../../interfaces/search-state';

export type SearchHistoryItem = SearchState & { timestamp: number };

@Injectable({
  providedIn: 'root',
})
export class SearchHistoryService {
  private readonly STORAGE_KEY = 'booked_recent_searches';

  getHistory(): SearchHistoryItem[] {
    const history = localStorage.getItem(this.STORAGE_KEY);
    return history ? JSON.parse(history) : [];
  }

  addToHistory(search: SearchState): void {
    let history = this.getHistory();

    // ZMIANA: Porównujemy guests i rooms (usunieto adults/children)
    history = history.filter(
      (item) =>
        item.location !== search.location ||
        item.guests !== search.guests ||
        item.rooms !== search.rooms,
    );

    const newItem: SearchHistoryItem = {
      ...search,
      timestamp: Date.now(),
    };

    history.unshift(newItem);

    if (history.length > 5) {
      history = history.slice(0, 5);
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
  }

  clearHistory(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
