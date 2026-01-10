import { Component, inject, input, output, signal, computed, OnInit } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth/auth.service';
import { UserService } from '../../services/user/user.service';
import { BookingService } from '../../services/booking/booking.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { StepsModule } from 'primeng/steps';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { PersonalDataEditComponent } from '../personal-data-edit/personal-data-edit.component';
import { Room } from '../../interfaces/room';
import { BookingRequest } from '../../interfaces/dtos/booking-request';
import { BookingResponse } from '../../interfaces/dtos/booking-response';
import { UserDto } from '../../interfaces/dtos/user-dto';
import { RegisterRequest } from '../../interfaces/dtos/register-request';
import { LoginRequest } from '../../interfaces/dtos/login-request';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-booking-process',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    StepsModule,
    CardModule,
    DividerModule,
    TagModule,
    PersonalDataEditComponent,
  ],
  providers: [DatePipe],
  templateUrl: './booking-process.component.html',
  styleUrl: './booking-process.component.scss',
})
export class BookingProcessComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private bookingService = inject(BookingService);
  private datePipe = inject(DatePipe);
  private messageService = inject(MessageService);

  room = input.required<Room>();
  dates = input.required<Date[]>();

  completed = output<void>();

  currentStep = signal(0);
  currentUser = signal<UserDto | null>(null);
  bookingResult = signal<BookingResponse | null>(null);
  isLoginMode = signal(true);

  isEditingData = signal(false);
  isLoading = signal(false);

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  registerForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['CLIENT' as const],
  });

  stepsItems = [
    { label: 'Konto' },
    { label: 'Dane' },
    { label: 'Płatność' },
    { label: 'Podsumowanie' },
  ];

  totalPrice = computed(() => {
    const r = this.room();
    const d = this.dates();
    if (!r || !d || !d[0] || !d[1]) return 0;
    const diffTime = Math.abs(d[1].getTime() - d[0].getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * r.pricePerNight;
  });

  async ngOnInit() {
    if (this.authService.isLoggedIn()) {
      this.currentStep.set(1);
      await this.loadUser();
    } else {
      this.currentStep.set(0);
    }
  }

  async loadUser() {
    try {
      const user = await firstValueFrom(this.userService.getMe());
      this.currentUser.set(user);
    } catch (e) {
      console.error('Failed to load user', e);
    }
  }

  toggleAuthMode() {
    this.isLoginMode.update((v) => !v);
  }

  goBack() {
    if (this.currentStep() > 0) {
      this.currentStep.update((v) => v - 1);
    }
  }

  async handleLogin() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.isLoading.set(true);
    const req: LoginRequest = this.loginForm.getRawValue();
    try {
      await firstValueFrom(this.authService.login(req));
      this.messageService.add({ severity: 'success', summary: 'Zalogowano pomyślnie' });
      await this.loadUser();
      this.currentStep.set(1);
    } catch (err) {
      console.error('Login error:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd logowania',
        detail: 'Nieprawidłowy email lub hasło.',
      });
    } finally {
      this.isLoading.set(false);
    }
  }

  async handleRegistration() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.isLoading.set(true);
    const req: RegisterRequest = { ...this.registerForm.getRawValue(), role: 'CLIENT' };
    try {
      await firstValueFrom(this.authService.register(req));
      this.messageService.add({
        severity: 'success',
        summary: 'Konto utworzone',
        detail: 'Przechodzimy do weryfikacji danych.',
      });
      await this.loadUser();
      this.currentStep.set(1);
    } catch (err) {
      console.error('Registration error:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd rejestracji',
        detail: 'Nie udało się utworzyć konta.',
      });
    } finally {
      this.isLoading.set(false);
    }
  }

  proceedToPayment() {
    if (!this.currentUser()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Błąd',
        detail: 'Brak danych użytkownika.',
      });
      return;
    }
    this.currentStep.set(2);
  }

  async processPayment(success: boolean) {
    if (!success) {
      this.messageService.add({
        severity: 'error',
        summary: 'Płatność odrzucona',
        detail: 'Anulowałeś płatność.',
      });
      return;
    }

    this.isLoading.set(true);

    try {
      const user = this.currentUser()!;
      const d = this.dates();

      const bookingReq: BookingRequest = {
        userId: user.id,
        roomId: this.room().id,
        checkInDate: this.datePipe.transform(d[0], 'yyyy-MM-dd')!,
        checkOutDate: this.datePipe.transform(d[1], 'yyyy-MM-dd')!,
      };

      let booking = this.bookingResult();

      if (!booking) {
        booking = await firstValueFrom(this.bookingService.createBooking(bookingReq));
        this.bookingResult.set(booking);
      }

      await new Promise((resolve) => setTimeout(resolve, 800));

      await firstValueFrom(this.bookingService.payBooking(booking.id));

      const updatedBooking = { ...booking, status: 'PAID' };
      this.bookingResult.set(updatedBooking);

      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: 'Płatność przyjęta. Rezerwacja opłacona.',
      });
      this.currentStep.set(3);
    } catch (err) {
      console.error('Payment error:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Wystąpił problem z przetwarzaniem rezerwacji lub płatności.',
      });
    } finally {
      this.isLoading.set(false);
    }
  }

  onUserUpdated() {
    this.loadUser();
    this.isEditingData.set(false);
    this.messageService.add({
      severity: 'success',
      summary: 'Zaktualizowano',
      detail: 'Dane zostały zapisane.',
    });
  }
}
