import { Component, output, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { LoginFormComponent } from '../login-form/login-form.component';
import { RegisterFormComponent } from '../register-form/register-form.component';

@Component({
  selector: 'app-booking-auth',
  imports: [ButtonModule, LoginFormComponent, RegisterFormComponent],
  templateUrl: './booking-auth.component.html',
  styleUrl: './booking-auth.component.scss',
})
export class BookingAuthComponent {
  authSuccess = output<void>();
  isLoginMode = signal(true);
}
