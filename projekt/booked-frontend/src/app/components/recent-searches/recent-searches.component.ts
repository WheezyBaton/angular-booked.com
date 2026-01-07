import { Component, inject, signal } from '@angular/core';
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
  providers: [DatePipe],
  templateUrl: './recent-searches.component.html',
  styleUrl: './recent-searches.component.scss',
})
export class RecentSearchesComponent {
  private searchHistoryService = inject(SearchHistoryService);
  private searchService = inject(SearchService);
  private router = inject(Router);
  private datePipe = inject(DatePipe);

  recentSearches = signal<SearchHistoryItem[]>(this.searchHistoryService.getHistory());

  clear() {
    this.searchHistoryService.clearHistory();
    this.recentSearches.set([]);
  }

  reuseSearch(item: SearchHistoryItem) {
    const dates = item.dates ? item.dates.map((d) => new Date(d)) : undefined;

    this.searchService.updateSearch({
      location: item.location,
      dates: dates,
      adults: item.adults,
      children: item.children,
      rooms: item.rooms,
      amenities: item.amenities,
    });

    const queryParams: Params = {
      location: item.location,
      adults: item.adults,
      children: item.children,
      rooms: item.rooms,
    };

    if (dates && dates[0]) {
      queryParams['start'] = this.datePipe.transform(dates[0], 'yyyy-MM-dd');
    }

    if (dates && dates[1]) {
      queryParams['end'] = this.datePipe.transform(dates[1], 'yyyy-MM-dd');
    }

    this.router.navigate(['/properties'], { queryParams });
  }
}
