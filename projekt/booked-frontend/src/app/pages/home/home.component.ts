import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RecentSearchesComponent } from '../../components/properties/search/recent-searches/recent-searches.component';

@Component({
  selector: 'app-home',
  imports: [RecentSearchesComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
