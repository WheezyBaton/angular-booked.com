import {
  Component,
  inject,
  input,
  output,
  signal,
  linkedSignal,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonalDataEditComponent {
  private readonly userService: UserService = inject(UserService);

  public readonly currentUser: InputSignal<UserDto> = input.required<UserDto>();

  public readonly userUpdated: OutputEmitterRef<void> = output<void>();
  public readonly cancelEdit: OutputEmitterRef<void> = output<void>();

  public readonly firstName: WritableSignal<string> = linkedSignal(
    () => this.currentUser().firstName,
  );
  public readonly lastName: WritableSignal<string> = linkedSignal(
    () => this.currentUser().lastName,
  );
  public readonly email: WritableSignal<string> = linkedSignal(() => this.currentUser().email);

  public readonly isSaving: WritableSignal<boolean> = signal<boolean>(false);
  public readonly errorMessage: WritableSignal<string | null> = signal<string | null>(null);

  public onSubmit(form: NgForm): void {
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
      next: (): void => {
        this.isSaving.set(false);
        this.userUpdated.emit();
      },
      error: (err: HttpErrorResponse): void => {
        this.isSaving.set(false);
        if (err.status === 409) {
          this.errorMessage.set('Ten adres email jest już zajęty.');
        } else {
          this.errorMessage.set('Wystąpił błąd podczas zapisywania zmian.');
        }
      },
    });
  }

  public onCancel(): void {
    this.firstName.set(this.currentUser().firstName);
    this.lastName.set(this.currentUser().lastName);
    this.email.set(this.currentUser().email);

    this.cancelEdit.emit();
  }
}
