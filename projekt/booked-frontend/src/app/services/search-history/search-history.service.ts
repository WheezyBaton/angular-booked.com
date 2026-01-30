import { Injectable, signal, Signal, WritableSignal } from '@angular/core';
import { SearchState } from '../../interfaces/shared/search-state';

export type SearchHistoryItem = SearchState & { timestamp: number };

type SearchHistoryItemJson = Omit<SearchHistoryItem, 'dates'> & {
  dates?: string[] | null;
};

@Injectable({
  providedIn: 'root',
})
export class SearchHistoryService {
  private readonly STORAGE_KEY: string = 'booked_recent_searches';
  private readonly MAX_ITEMS: number = 5;

  private readonly historySignal: WritableSignal<SearchHistoryItem[]> = signal<SearchHistoryItem[]>(
    [],
  );

  public readonly history: Signal<SearchHistoryItem[]> = this.historySignal.asReadonly();

  public constructor() {
    this.loadFromStorage();
  }

  public addToHistory(search: SearchState): void {
    const newItem: SearchHistoryItem = {
      ...search,
      timestamp: Date.now(),
    };

    this.historySignal.update((current: SearchHistoryItem[]): SearchHistoryItem[] => {
      const filtered: SearchHistoryItem[] = current.filter(
        (item: SearchHistoryItem): boolean => !this.isSameSearch(item, search),
      );

      const updated: SearchHistoryItem[] = [newItem, ...filtered].slice(0, this.MAX_ITEMS);

      this.saveToStorage(updated);

      return updated;
    });
  }

  public clearHistory(): void {
    this.historySignal.set([]);
    localStorage.removeItem(this.STORAGE_KEY);
  }

  private loadFromStorage(): void {
    const rawData: string | null = localStorage.getItem(this.STORAGE_KEY);
    if (!rawData) {
      return;
    }

    try {
      const parsed: unknown = JSON.parse(rawData);
      const items: SearchHistoryItem[] = this.processParsedData(parsed);

      this.historySignal.set(items);
    } catch (error) {
      console.error('Błąd parsowania historii wyszukiwania:', error);
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  private processParsedData(parsed: unknown): SearchHistoryItem[] {
    if (!Array.isArray(parsed)) {
      return [];
    }

    const hydrated: SearchHistoryItem[] = [];

    for (const item of parsed) {
      if (this.isValidItem(item)) {
        hydrated.push({
          ...item,
          dates: Array.isArray(item.dates) ? item.dates.map((d: string) => new Date(d)) : null,
        });
      }
    }

    return hydrated;
  }

  private saveToStorage(items: SearchHistoryItem[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
  }

  private isSameSearch(item: SearchHistoryItem, search: SearchState): boolean {
    return (
      item.location === search.location &&
      item.guests === search.guests &&
      item.roomCount === search.roomCount
    );
  }

  private isValidItem(item: unknown): item is SearchHistoryItemJson {
    return (
      typeof item === 'object' &&
      item !== null &&
      'location' in item &&
      typeof item.location === 'string' &&
      'timestamp' in item &&
      typeof item.timestamp === 'number'
    );
  }
}
