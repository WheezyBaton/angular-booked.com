import { Component } from '@angular/core';
import { RecentSearchesComponent } from '../../components/recent-searches/recent-searches.component';

@Component({
  selector: 'app-home',
  imports: [RecentSearchesComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {

}
