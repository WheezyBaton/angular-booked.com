import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';
import { TableModule } from 'primeng/table';
import { RoomDto } from '../../../../interfaces/property/room/room-dto';

@Component({
  selector: 'app-owner-property-rooms-list',
  imports: [TableModule, CurrencyPipe],
  templateUrl: './owner-property-rooms-list.component.html',
  styleUrl: './owner-property-rooms-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerPropertyRoomsListComponent {
  public readonly rooms: InputSignal<RoomDto[]> = input.required<RoomDto[]>();
}
