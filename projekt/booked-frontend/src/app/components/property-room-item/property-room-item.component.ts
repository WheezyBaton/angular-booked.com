import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-property-room-item',
  imports: [ReactiveFormsModule, InputTextModule, InputNumberModule, ButtonModule, TooltipModule],
  templateUrl: './property-room-item.component.html',
  styleUrl: './property-room-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyRoomItemComponent {
  public readonly form: InputSignal<FormGroup> = input.required<FormGroup>();
  public readonly index: InputSignal<number> = input.required<number>();
  public readonly remove: OutputEmitterRef<void> = output<void>();
}
