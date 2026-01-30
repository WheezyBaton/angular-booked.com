import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import {
  SearchHistoryItem,
  SearchHistoryService,
} from '../../../../services/search-history/search-history.service';
import { SearchService } from '../../../../services/search/search.service';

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

    //otypowac
    this.searchService.updateSearch({
      location: item.location,
      dates: dates,
      guests: item.guests,
      roomCount: item.roomCount,
      amenities: item.amenities,
    });

    const queryParams: Record<string, string | number | undefined> = {
      city: item.location,
      guests: item.guests,
      roomCount: item.roomCount,
    };

    if (dates?.[0]) {
      queryParams['start'] = this.datePipe.transform(dates[0], 'yyyy-MM-dd') ?? undefined;
    }

    if (dates?.[1]) {
      queryParams['end'] = this.datePipe.transform(dates[1], 'yyyy-MM-dd') ?? undefined;
    }

    void this.router.navigate(['/properties'], { queryParams });
  }
}
