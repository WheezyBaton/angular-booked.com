import { Component, inject, signal, ChangeDetectionStrategy, WritableSignal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import {
  SearchHistoryService,
  SearchHistoryItem,
} from '../../services/search-history/search-history.service';
import { SearchService } from '../../services/search/search.service';
import { Router, Params } from '@angular/router';

@Component({
  selector: 'app-recent-searches',
  imports: [ButtonModule, DatePipe],
  templateUrl: './recent-searches.component.html',
  styleUrl: './recent-searches.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecentSearchesComponent {
  private readonly searchHistoryService: SearchHistoryService = inject(SearchHistoryService);
  private readonly searchService: SearchService = inject(SearchService);
  private readonly router: Router = inject(Router);
  private readonly datePipe: DatePipe = inject(DatePipe);

  public readonly recentSearches: WritableSignal<SearchHistoryItem[]> = signal<SearchHistoryItem[]>(
    this.searchHistoryService.getHistory(),
  );

  public clear(): void {
    this.searchHistoryService.clearHistory();
    this.recentSearches.set([]);
  }

  public reuseSearch(item: SearchHistoryItem): void {
    const dates: Date[] | undefined = item.dates
      ? item.dates.map((d: Date | string) => new Date(d))
      : undefined;

    this.searchService.updateSearch({
      location: item.location,
      dates: dates,
      guests: item.guests,
      rooms: item.rooms,
      amenities: item.amenities,
    });

    const queryParams: Params = {
      city: item.location,
      guests: item.guests,
      rooms: item.rooms,
    };

    if (dates && dates[0]) {
      queryParams['start'] = this.datePipe.transform(dates[0], 'yyyy-MM-dd');
    }

    if (dates && dates[1]) {
      queryParams['end'] = this.datePipe.transform(dates[1], 'yyyy-MM-dd');
    }

    void this.router.navigate(['/properties'], { queryParams });
  }
}
