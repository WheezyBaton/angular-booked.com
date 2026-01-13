import { Component, inject, input, output, signal, computed, resource } from '@angular/core';
import { DatePipe } from '@angular/common';
import { StepsModule } from 'primeng/steps';
import { MessageService } from 'primeng/api';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth/auth.service';
import { UserService } from '../../services/user/user.service';
import { BookingService } from '../../services/booking/booking.service';
import { Room } from '../../interfaces/room';
import { BookingRequest } from '../../interfaces/dtos/booking-request';
import { BookingResponse } from '../../interfaces/dtos/booking-response';
import { BookingAuthComponent } from './../booking-auth/booking-auth.component';
import { BookingUserStepComponent } from './../booking-user-step/booking-user-step.component';
import { BookingPaymentComponent } from './../booking-payment/booking-payment.component';
import { BookingSuccessComponent } from './../booking-success/booking-success.component';

@Component({
  selector: 'app-booking-process',
  imports: [
    StepsModule,
    BookingAuthComponent,
    BookingUserStepComponent,
    BookingPaymentComponent,
    BookingSuccessComponent,
  ],
  providers: [DatePipe],
  templateUrl: './booking-process.component.html',
  styleUrl: './booking-process.component.scss',
})
export class BookingProcessComponent {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private bookingService = inject(BookingService);
  private datePipe = inject(DatePipe);
  private messageService = inject(MessageService);

  room = input.required<Room>();
  dates = input.required<Date[]>();
  completed = output<void>();

  userResource = resource({
    loader: async () => {
      if (!this.authService.isLoggedIn()) return null;
      return await firstValueFrom(this.userService.getMe());
    },
  });

  currentStep = signal(this.authService.isLoggedIn() ? 1 : 0);
  isPaymentLoading = signal(false);
  bookingResult = signal<BookingResponse | null>(null);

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
    const diffDays = Math.ceil(diffTime / 86400000);

    return diffDays * r.pricePerNight;
  });

  onAuthSuccess() {
    this.userResource.reload();
    this.currentStep.set(1);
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

    this.isPaymentLoading.set(true);

    try {
      const user = this.userResource.value();
      if (!user) throw new Error('Brak danych użytkownika');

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

      this.bookingResult.update((b) => (b ? { ...b, status: 'PAID' } : null));

      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: 'Rezerwacja opłacona.',
      });

      this.currentStep.set(3);
    } catch (err) {
      console.error('Payment error:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Wystąpił problem z przetwarzaniem rezerwacji.',
      });
    } finally {
      this.isPaymentLoading.set(false);
    }
  }
}
