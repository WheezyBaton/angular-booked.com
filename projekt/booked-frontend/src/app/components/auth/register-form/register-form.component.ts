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
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { RadioButtonModule } from 'primeng/radiobutton';
import { finalize } from 'rxjs';
import { RegisterRequest } from '../../../interfaces/auth/register-request';
import { AuthService } from '../../../services/auth/auth.service';
import { RegisterForm } from '../../../interfaces/auth/register-form';
import { UserRole } from '../../../interfaces/user/role';

@Component({
  selector: 'app-register-form',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
    RadioButtonModule,
  ],
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterFormComponent {
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly authService: AuthService = inject(AuthService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly success: OutputEmitterRef<void> = output<void>();

  public readonly isLoading: WritableSignal<boolean> = signal<boolean>(false);
  public readonly errorMessage: WritableSignal<string | null> = signal<string | null>(null);

  public readonly form: FormGroup<RegisterForm> = this.fb.group(
    {
      firstName: [
        '',
        [
          (c: AbstractControl): ValidationErrors | null => Validators.required(c),
          Validators.minLength(2),
        ],
      ],
      lastName: [
        '',
        [
          (c: AbstractControl): ValidationErrors | null => Validators.required(c),
          Validators.minLength(2),
        ],
      ],
      email: [
        '',
        [
          (c: AbstractControl): ValidationErrors | null => Validators.required(c),
          (c: AbstractControl): ValidationErrors | null => Validators.email(c),
        ],
      ],
      password: [
        '',
        [
          (c: AbstractControl): ValidationErrors | null => Validators.required(c),
          Validators.minLength(6),
        ],
      ],
      confirmPassword: [
        '',
        [(c: AbstractControl): ValidationErrors | null => Validators.required(c)],
      ],
      role: this.fb.control<UserRole>('CLIENT', (c: AbstractControl): ValidationErrors | null =>
        Validators.required(c),
      ),
    },
    {
      validators: (control: AbstractControl): ValidationErrors | null =>
        this.passwordMatchValidator(control),
    },
  );

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value as string | undefined;
    const confirm = control.get('confirmPassword')?.value as string | undefined;

    return password === confirm ? null : { passwordMismatch: true };
  }

  public onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();

    const request: RegisterRequest = {
      firstName: raw.firstName ?? '',
      lastName: raw.lastName ?? '',
      email: raw.email ?? '',
      password: raw.password ?? '',
      role: raw.role ?? 'CLIENT',
    };

    this.authService
      .register(request)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (): void => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Konto utworzone pomyślnie.',
          });
          this.success.emit();
        },
        error: (err: HttpErrorResponse): void => {
          if (err.status === 409) {
            this.errorMessage.set('Ten email jest już zajęty.');
          } else {
            this.errorMessage.set('Wystąpił błąd rejestracji.');
          }
        },
      });
  }
}
