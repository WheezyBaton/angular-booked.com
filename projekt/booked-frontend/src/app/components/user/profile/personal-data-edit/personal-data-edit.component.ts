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
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { firstValueFrom } from 'rxjs';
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
  private readonly messageService: MessageService = inject(MessageService);

  public readonly currentUser: InputSignal<UserDto> = input.required<UserDto>();

  public readonly userUpdated: OutputEmitterRef<void> = output<void>();
  public readonly cancelEdit: OutputEmitterRef<void> = output<void>();

  protected readonly firstName = linkedSignal(() => this.currentUser().firstName);
  protected readonly lastName = linkedSignal(() => this.currentUser().lastName);
  protected readonly email = linkedSignal(() => this.currentUser().email);

  protected readonly isSaving: WritableSignal<boolean> = signal<boolean>(false);

  protected async onSubmit(form: NgForm): Promise<void> {
    if (form.invalid) {
      Object.values(form.controls).forEach((control) => control.markAsTouched());

      return;
    }

    this.isSaving.set(true);

    const requestData: UpdateUserRequest = {
      firstName: this.firstName(),
      lastName: this.lastName(),
      email: this.email(),
    };

    try {
      await firstValueFrom(this.userService.updateMe(requestData));

      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: 'Dane zostały zaktualizowane.',
      });
      this.userUpdated.emit();
    } finally {
      this.isSaving.set(false);
    }
  }

  protected onCancel(): void {
    this.firstName.set(this.currentUser().firstName);
    this.lastName.set(this.currentUser().lastName);
    this.email.set(this.currentUser().email);

    this.cancelEdit.emit();
  }
}
