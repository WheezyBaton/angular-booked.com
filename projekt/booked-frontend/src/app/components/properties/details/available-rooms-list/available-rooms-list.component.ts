import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { RoomDto } from '../../../../interfaces/property/room/room-dto';

@Component({
  selector: 'app-available-rooms-list',
  imports: [CurrencyPipe, ButtonModule, TooltipModule],
  templateUrl: './available-rooms-list.component.html',
  styleUrl: './available-rooms-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvailableRoomsListComponent {
  public readonly rooms: InputSignal<RoomDto[]> = input<RoomDto[]>([]);
  public readonly book: OutputEmitterRef<RoomDto> = output<RoomDto>();
  public readonly isBanned: InputSignal<boolean> = input<boolean>(false);
}
