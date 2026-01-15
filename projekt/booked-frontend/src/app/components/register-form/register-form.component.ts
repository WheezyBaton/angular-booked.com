import {
  Component,
  inject,
  output,
  signal,
  ChangeDetectionStrategy,
  OutputEmitterRef,
  WritableSignal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
  FormGroup,
  FormControl,
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { RadioButtonModule } from 'primeng/radiobutton';
import { AuthService } from '../../services/auth/auth.service';
import { RegisterRequest } from '../../interfaces/dtos/register-request';
import { MessageService } from 'primeng/api';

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

  public readonly form: FormGroup<{
    firstName: FormControl<string>;
    lastName: FormControl<string>;
    email: FormControl<string>;
    password: FormControl<string>;
    confirmPassword: FormControl<string>;
    role: FormControl<'CLIENT' | 'OWNER'>;
  }> = this.fb.nonNullable.group(
    {
      firstName: this.fb.nonNullable.control('', [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.minLength(2)(c),
      ]),
      lastName: this.fb.nonNullable.control('', [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.minLength(2)(c),
      ]),
      email: this.fb.nonNullable.control('', [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.email(c),
      ]),
      password: this.fb.nonNullable.control('', [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.minLength(6)(c),
      ]),
      confirmPassword: this.fb.nonNullable.control('', [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
      ]),
      role: this.fb.nonNullable.control<'CLIENT' | 'OWNER'>('CLIENT', [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
      ]),
    },
    {
      validators: (c: AbstractControl): ValidationErrors | null => this.passwordMatchValidator(c),
    },
  );

  public passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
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
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: raw.email,
      password: raw.password,
      role: raw.role,
    };

    this.authService.register(request).subscribe({
      next: (): void => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sukces',
          detail: 'Konto utworzone pomyślnie.',
        });
        this.success.emit();
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse): void => {
        this.isLoading.set(false);
        if (err.status === 409) {
          this.errorMessage.set('Ten email jest już zajęty.');
        } else {
          this.errorMessage.set('Wystąpił błąd rejestracji.');
        }
      },
    });
  }
}
