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
import { firstValueFrom } from 'rxjs';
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

  public readonly form: FormGroup<RegisterForm> = this.fb.group(
    {
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: this.fb.control<UserRole | null>('CLIENT', Validators.required),
    },
    {
      validators: RegisterFormComponent.passwordMatchValidator,
    },
  );

  private static passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const passwordRaw: unknown = control.get('password')?.value;
    const confirmRaw: unknown = control.get('confirmPassword')?.value;

    const password = typeof passwordRaw === 'string' ? passwordRaw : null;
    const confirm = typeof confirmRaw === 'string' ? confirmRaw : null;

    return password === confirm ? null : { passwordMismatch: true };
  }

  public async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);

    const raw = this.form.getRawValue();

    const request: RegisterRequest = {
      firstName: raw.firstName ?? '',
      lastName: raw.lastName ?? '',
      email: raw.email ?? '',
      password: raw.password ?? '',
      role: raw.role ?? 'CLIENT',
    };

    try {
      await firstValueFrom(this.authService.register(request));
      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: 'Konto utworzone pomyślnie.',
      });
      this.success.emit();
    } finally {
      this.isLoading.set(false);
    }
  }
}
