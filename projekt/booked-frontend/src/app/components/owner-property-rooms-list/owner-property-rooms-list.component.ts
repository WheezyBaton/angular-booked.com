import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Room } from '../../interfaces/room';

@Component({
  selector: 'app-owner-property-rooms-list',
  imports: [TableModule, CurrencyPipe],
  templateUrl: './owner-property-rooms-list.component.html',
  styleUrl: './owner-property-rooms-list.component.scss',
})
export class OwnerPropertyRoomsListComponent {
  rooms = input.required<Room[]>();
}
