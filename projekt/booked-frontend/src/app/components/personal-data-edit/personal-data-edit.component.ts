import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../services/user/user.service';
import { UserDto } from '../../interfaces/dtos/user-dto';
import { UpdateUserRequest } from '../../interfaces/dtos/update-user-request';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-personal-data-edit',
  imports: [CommonModule, ReactiveFormsModule, InputTextModule, ButtonModule, MessageModule],
  templateUrl: './personal-data-edit.component.html',
  styleUrl: './personal-data-edit.component.scss',
})
export class PersonalDataEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);

  currentUser = input.required<UserDto>();

  userUpdated = output<void>();
  cancelEdit = output<void>();

  isSaving = signal(false);
  errorMessage = signal<string | null>(null);

  editForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit() {
    const user = this.currentUser();
    this.editForm.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    });
  }

  onSubmit() {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const requestData: UpdateUserRequest = this.editForm.getRawValue();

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
    this.cancelEdit.emit();
  }
}
