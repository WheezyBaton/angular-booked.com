import { Component, inject, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../services/auth/auth.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-booking-auth',
  imports: [FormsModule, ButtonModule, InputTextModule, PasswordModule],
  templateUrl: './booking-auth.component.html',
  styleUrl: './booking-auth.component.scss',
})
export class BookingAuthComponent {
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  authSuccess = output<void>();

  isLoginMode = signal(true);
  isLoading = signal(false);

  loginData = { email: '', password: '' };
  registerData = { firstName: '', lastName: '', email: '', password: '', role: 'CLIENT' as const };

  async handleLogin(form: NgForm) {
    if (form.invalid) return;
    this.isLoading.set(true);
    try {
      await firstValueFrom(this.authService.login(this.loginData));
      this.messageService.add({ severity: 'success', summary: 'Zalogowano pomyślnie' });
      this.authSuccess.emit();
    } catch {
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd logowania',
        detail: 'Nieprawidłowe dane.',
      });
    } finally {
      this.isLoading.set(false);
    }
  }

  async handleRegistration(form: NgForm) {
    if (form.invalid) return;
    this.isLoading.set(true);
    try {
      await firstValueFrom(this.authService.register(this.registerData));
      this.messageService.add({ severity: 'success', summary: 'Konto utworzone' });
      this.authSuccess.emit();
    } catch {
      this.messageService.add({ severity: 'error', summary: 'Błąd rejestracji' });
    } finally {
      this.isLoading.set(false);
    }
  }
}
