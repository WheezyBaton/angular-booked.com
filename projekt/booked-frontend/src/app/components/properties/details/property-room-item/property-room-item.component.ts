import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RoomForm } from '../../../../interfaces/property/room/room-form';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-property-room-item',
  imports: [ReactiveFormsModule, InputTextModule, InputNumberModule, ButtonModule, TooltipModule],
  templateUrl: './property-room-item.component.html',
  styleUrl: './property-room-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyRoomItemComponent {
  public readonly form: InputSignal<FormGroup<RoomForm>> = input.required<FormGroup<RoomForm>>();
  public readonly index: InputSignal<number> = input.required<number>();
  public readonly remove: OutputEmitterRef<void> = output<void>();
  public readonly isBanned: InputSignal<boolean> = input<boolean>(false);
}
