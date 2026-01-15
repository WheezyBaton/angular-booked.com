import { Injectable } from '@angular/core';
import { SearchState } from '../../interfaces/search-state';

export type SearchHistoryItem = SearchState & { timestamp: number };

@Injectable({
  providedIn: 'root',
})
export class SearchHistoryService {
  private readonly STORAGE_KEY: string = 'booked_recent_searches';

  public getHistory(): SearchHistoryItem[] {
    const history: string | null = localStorage.getItem(this.STORAGE_KEY);

    return history ? (JSON.parse(history) as SearchHistoryItem[]) : [];
  }

  public addToHistory(search: SearchState): void {
    let history: SearchHistoryItem[] = this.getHistory();

    history = history.filter(
      (item: SearchHistoryItem) =>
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

  public clearHistory(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
