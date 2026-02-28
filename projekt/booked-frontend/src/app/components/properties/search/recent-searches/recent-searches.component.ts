import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import {
  SearchHistoryItem,
  SearchHistoryService,
} from '../../../../services/search-history/search-history.service';
import { SearchService } from '../../../../services/search/search.service';
import { SearchState } from '../../../../interfaces/shared/search-state';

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

  public readonly recentSearches = this.searchHistoryService.history;

  public clear(): void {
    this.searchHistoryService.clearHistory();
  }

  public reuseSearch(item: SearchHistoryItem): void {
    const dates: Date[] | undefined = item.dates?.map((d) => new Date(d));

    const searchParams: SearchState = {
      location: item.location,
      dates: dates ?? null,
      guests: item.guests,
      roomCount: item.roomCount,
      amenities: item.amenities,
    };

    this.searchService.updateSearch(searchParams);

    const queryParams = this.buildQueryParams(item, dates);
    void this.router.navigate(['/properties'], { queryParams });
  }

  private buildQueryParams(
    item: SearchHistoryItem,
    dates: Date[] | undefined
  ): Record<string, string | number | undefined> {
    const params: Record<string, string | number | undefined> = {
      city: item.location,
      guests: item.guests,
      roomCount: item.roomCount,
    };

    if (dates?.[0]) {
      params['start'] = this.formatDate(dates[0]);
    }

    if (dates?.[1]) {
      params['end'] = this.formatDate(dates[1]);
    }

    return params;
  }

  private formatDate(date: Date): string | undefined {
    return this.datePipe.transform(date, 'yyyy-MM-dd') ?? undefined;
  }
}
