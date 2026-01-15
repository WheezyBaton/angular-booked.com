import {
  Component,
  inject,
  output,
  signal,
  ChangeDetectionStrategy,
  OutputEmitterRef,
  WritableSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormGroup,
  FormControl,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../services/auth/auth.service';
import { LoginRequest } from '../../interfaces/dtos/login-request';

@Component({
  selector: 'app-login-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
  ],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginFormComponent {
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly authService: AuthService = inject(AuthService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly success: OutputEmitterRef<void> = output<void>();

  public readonly isLoading: WritableSignal<boolean> = signal<boolean>(false);
  public readonly errorMessage: WritableSignal<string | null> = signal<string | null>(null);

  public readonly form: FormGroup<{
    email: FormControl<string>;
    password: FormControl<string>;
  }> = this.fb.nonNullable.group({
    email: [
      '',
      [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.email(c),
      ],
    ],
    password: ['', [(c: AbstractControl): ValidationErrors | null => Validators.required(c)]],
  });

  public onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const request: LoginRequest = this.form.getRawValue();

    this.authService.login(request).subscribe({
      next: (): void => {
        this.messageService.add({
          severity: 'success',
          summary: 'Witaj!',
          detail: 'Zalogowano pomyślnie.',
        });
        this.success.emit();
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse): void => {
        this.isLoading.set(false);
        if (err.status === 401 || err.status === 403) {
          this.errorMessage.set('Nieprawidłowy email lub hasło.');
        } else {
          this.errorMessage.set('Wystąpił błąd serwera.');
        }
      },
    });
  }
}
