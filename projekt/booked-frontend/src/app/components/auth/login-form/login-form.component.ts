import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OutputEmitterRef,
  WritableSignal,
  inject,
  output,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { LoginRequest } from '../../../interfaces/auth/login-request';
import { AuthService } from '../../../services/auth/auth.service';

@Component({
  selector: 'app-login-form',
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, PasswordModule, MessageModule],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginFormComponent {
  private readonly fb: NonNullableFormBuilder = inject(NonNullableFormBuilder);
  private readonly authService: AuthService = inject(AuthService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly success: OutputEmitterRef<void> = output<void>();

  protected readonly isLoading: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly errorMessage: WritableSignal<string | null> = signal<string | null>(null);

  protected readonly form: FormGroup<{
    email: FormControl<string>;
    password: FormControl<string>;
  }> = this.fb.group({
    email: [
      '',
      [(c: AbstractControl) => Validators.required(c), (c: AbstractControl) => Validators.email(c)],
    ],
    password: ['', [(c: AbstractControl) => Validators.required(c)]],
  });

  protected get hasEmailError(): boolean {
    const control = this.form.controls.email;

    return control.invalid && control.touched;
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const request: LoginRequest = this.form.getRawValue();

    this.authService.login(request).subscribe({
      next: () => this.handleLoginSuccess(),
      error: (err: HttpErrorResponse) => this.handleLoginError(err),
    });
  }

  private handleLoginSuccess(): void {
    this.messageService.add({
      severity: 'success',
      summary: 'Witaj!',
      detail: 'Zalogowano pomyślnie.',
    });
    this.success.emit();
    this.isLoading.set(false);
  }

  private handleLoginError(err: HttpErrorResponse): void {
    this.isLoading.set(false);
    if (err.status === 401 || err.status === 403) {
      this.errorMessage.set('Nieprawidłowy email lub hasło.');
    } else {
      this.errorMessage.set('Wystąpił błąd serwera.');
    }
  }
}
