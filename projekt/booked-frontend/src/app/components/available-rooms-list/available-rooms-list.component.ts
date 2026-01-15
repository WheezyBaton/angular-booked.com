import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Room } from '../../interfaces/room';

@Component({
  selector: 'app-available-rooms-list',
  imports: [CurrencyPipe],
  templateUrl: './available-rooms-list.component.html',
  styleUrl: './available-rooms-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvailableRoomsListComponent {
  public readonly rooms: InputSignal<Room[]> = input<Room[]>([]);
  public readonly book: OutputEmitterRef<Room> = output<Room>();
}
