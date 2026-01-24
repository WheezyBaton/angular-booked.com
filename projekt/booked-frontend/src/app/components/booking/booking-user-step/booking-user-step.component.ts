import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
  input,
  output,
  signal,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { UserDto } from '../../../interfaces/user/user-dto';
import { PersonalDataEditComponent } from '../../user/profile/personal-data-edit/personal-data-edit.component';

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

  protected readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);

  protected onUserUpdated(): void {
    this.isEditing.set(false);
    this.dataChanged.emit();
  }
}
