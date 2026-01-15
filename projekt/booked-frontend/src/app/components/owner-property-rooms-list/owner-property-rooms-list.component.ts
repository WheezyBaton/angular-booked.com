import { Component, input, ChangeDetectionStrategy, InputSignal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Room } from '../../interfaces/room';

@Component({
  selector: 'app-owner-property-rooms-list',
  imports: [TableModule, CurrencyPipe],
  templateUrl: './owner-property-rooms-list.component.html',
  styleUrl: './owner-property-rooms-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerPropertyRoomsListComponent {
  public readonly rooms: InputSignal<Room[]> = input.required<Room[]>();
}
