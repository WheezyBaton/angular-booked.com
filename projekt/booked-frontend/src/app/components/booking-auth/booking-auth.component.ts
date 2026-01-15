import {
  Component,
  output,
  signal,
  ChangeDetectionStrategy,
  OutputEmitterRef,
  WritableSignal,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { LoginFormComponent } from '../login-form/login-form.component';
import { RegisterFormComponent } from '../register-form/register-form.component';

@Component({
  selector: 'app-booking-auth',
  imports: [ButtonModule, LoginFormComponent, RegisterFormComponent],
  templateUrl: './booking-auth.component.html',
  styleUrl: './booking-auth.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingAuthComponent {
  public readonly authSuccess: OutputEmitterRef<void> = output<void>();
  public readonly isLoginMode: WritableSignal<boolean> = signal<boolean>(true);
}
