import { Component, input, output, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { PersonalDataEditComponent } from '../personal-data-edit/personal-data-edit.component';
import { UserDto } from '../../interfaces/dtos/user-dto';

@Component({
  selector: 'app-booking-user-step',
  imports: [ButtonModule, PersonalDataEditComponent],
  templateUrl: './booking-user-step.component.html',
  styleUrl: './booking-user-step.component.scss',
})
export class BookingUserStepComponent {
  user = input.required<UserDto>();

  next = output<void>();
  dataChanged = output<void>();

  isEditing = signal(false);

  onUserUpdated() {
    this.isEditing.set(false);
    this.dataChanged.emit();
  }
}
