import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { UpdateUserRequest } from '../../../../interfaces/user/update-user-request';
import { UserDto } from '../../../../interfaces/user/user-dto';
import { UserService } from '../../../../services/user/user.service';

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

  protected readonly firstName = linkedSignal(() => this.currentUser().firstName);
  protected readonly lastName = linkedSignal(() => this.currentUser().lastName);
  protected readonly email = linkedSignal(() => this.currentUser().email);

  protected readonly isSaving: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly errorMessage: WritableSignal<string | null> = signal<string | null>(null);

  protected onSubmit(form: NgForm): void {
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

  protected onCancel(): void {
    this.firstName.set(this.currentUser().firstName);
    this.lastName.set(this.currentUser().lastName);
    this.email.set(this.currentUser().email);

    this.cancelEdit.emit();
  }
}
