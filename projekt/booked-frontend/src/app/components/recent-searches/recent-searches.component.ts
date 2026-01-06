import { Component, OnInit, inject } from '@angular/core';
import { SearchHistoryService } from '../../services/search-history/search-history.service';
import { SearchCriteria } from '../../interfaces/search-criteria';
import { ButtonModule } from 'primeng/button';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-recent-searches',
  imports: [ButtonModule, DatePipe],
  templateUrl: './recent-searches.component.html',
  styleUrl: './recent-searches.component.scss',
})
export class RecentSearchesComponent implements OnInit {
  private searchHistoryService = inject(SearchHistoryService);
  recentSearches: SearchCriteria[] = [];

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.recentSearches = this.searchHistoryService.getHistory();
  }

  clear() {
    this.searchHistoryService.clearHistory();
    this.loadHistory();
  }

  reuseSearch(item: SearchCriteria) {
    console.log('Wybrano z historii:', item);
    // Tutaj możesz zaimplementować logikę, która:
    // 1. Uzupełnia SearchBarComponent danymi
    // 2. Lub od razu przekierowuje do wyników
  }
}
