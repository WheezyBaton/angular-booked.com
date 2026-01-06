import { Injectable } from '@angular/core';
import { SearchCriteria } from '../../interfaces/search-criteria';

@Injectable({
  providedIn: 'root'
})
export class SearchHistoryService {
  private readonly STORAGE_KEY = 'booked_recent_searches';

  getHistory(): SearchCriteria[] {
    const history = localStorage.getItem(this.STORAGE_KEY);
    return history ? JSON.parse(history) : [];
  }

  addToHistory(search: SearchCriteria): void {
    let history = this.getHistory();

    history = history.filter(item =>
      item.location !== search.location ||
      JSON.stringify(item.guests) !== JSON.stringify(search.guests)
    );

    history.unshift(search);

    if (history.length > 5) {
      history = history.slice(0, 5);
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
  }

  clearHistory(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
