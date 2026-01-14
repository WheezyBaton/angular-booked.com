import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Room } from '../../interfaces/room';

@Component({
  selector: 'app-available-rooms-list',
  imports: [CurrencyPipe],
  templateUrl: './available-rooms-list.component.html',
  styleUrl: './available-rooms-list.component.scss',
})
export class AvailableRoomsListComponent {
  rooms = input<Room[]>([]);
  book = output<Room>();
}
