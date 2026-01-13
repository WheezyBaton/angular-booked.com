import { Component, inject, input, output, signal, linkedSignal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { UserService } from '../../services/user/user.service';
import { UserDto } from '../../interfaces/dtos/user-dto';
import { UpdateUserRequest } from '../../interfaces/dtos/update-user-request';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-personal-data-edit',
  imports: [FormsModule, InputTextModule, ButtonModule, MessageModule],
  templateUrl: './personal-data-edit.component.html',
  styleUrl: './personal-data-edit.component.scss',
})
export class PersonalDataEditComponent {
  private userService = inject(UserService);

  currentUser = input.required<UserDto>();

  userUpdated = output<void>();
  cancelEdit = output<void>();

  firstName = linkedSignal(() => this.currentUser().firstName);
  lastName = linkedSignal(() => this.currentUser().lastName);
  email = linkedSignal(() => this.currentUser().email);

  isSaving = signal(false);
  errorMessage = signal<string | null>(null);

  onSubmit(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach((control) => control.markAsTouched());
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const requestData: UpdateUserRequest = {
      firstName: this.firstName(),
      lastName: this.lastName(),
      email: this.email(),
    };

    this.userService.updateMe(requestData).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.userUpdated.emit();
      },
      error: (err) => {
        this.isSaving.set(false);
        if (err.status === 409) {
          this.errorMessage.set('Ten adres email jest już zajęty.');
        } else {
          this.errorMessage.set('Wystąpił błąd podczas zapisywania zmian.');
        }
      },
    });
  }

  onCancel() {
    this.firstName.set(this.currentUser().firstName);
    this.lastName.set(this.currentUser().lastName);
    this.email.set(this.currentUser().email);

    this.cancelEdit.emit();
  }
}
