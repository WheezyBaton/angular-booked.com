import {
  Component,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { PersonalDataEditComponent } from '../personal-data-edit/personal-data-edit.component';
import { UserDto } from '../../interfaces/dtos/user-dto';

@Component({
  selector: 'app-booking-user-step',
  imports: [ButtonModule, PersonalDataEditComponent],
  templateUrl: './booking-user-step.component.html',
  styleUrl: './booking-user-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingUserStepComponent {
  public readonly user: InputSignal<UserDto> = input.required<UserDto>();

  public readonly next: OutputEmitterRef<void> = output<void>();
  public readonly dataChanged: OutputEmitterRef<void> = output<void>();

  public readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);

  public onUserUpdated(): void {
    this.isEditing.set(false);
    this.dataChanged.emit();
  }
}
