import { ChangeDetectionStrategy, Component, signal, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecentSearchesComponent } from '../../components/properties/search/recent-searches/recent-searches.component';

interface Destination {
  city: string;
  imageUrl: string;
  properties: number;
}

@Component({
  selector: 'app-home',
  imports: [RecentSearchesComponent, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  public readonly popularDestinations: WritableSignal<Destination[]> = signal([
    {
      city: 'Gdańsk',
      imageUrl: 'https://placehold.co/600x400?text=Gda%C5%84sk',
      properties: 1234,
    },
    {
      city: 'Kraków',
      imageUrl: 'https://placehold.co/600x400?text=Krak%C3%B3w',
      properties: 2560,
    },
    {
      city: 'Warszawa',
      imageUrl: 'https://placehold.co/600x400?text=Warszawa',
      properties: 3100,
    },
    {
      city: 'Zakopane',
      imageUrl: 'https://placehold.co/600x400?text=Zakopane',
      properties: 890,
    },
    {
      city: 'Wrocław',
      imageUrl: 'https://placehold.co/600x400?text=Wroc%C5%82aw',
      properties: 1800,
    },
  ]);
}
