import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  WritableSignal,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MenuItem, MessageService } from 'primeng/api';
import { StepsModule } from 'primeng/steps';
import { Subject, switchMap, merge, delay, Observable, of, tap } from 'rxjs';
import { BookingRequest } from '../../../interfaces/booking/booking-request';
import { BookingResponse } from '../../../interfaces/booking/booking-response';
import { UserDto } from '../../../interfaces/user/user-dto';
import { RoomDto } from '../../../interfaces/property/room/room-dto';
import { AuthService } from '../../../services/auth/auth.service';
import { BookingService } from '../../../services/booking/booking.service';
import { UserService } from '../../../services/user/user.service';
import { BookingAuthComponent } from '../booking-auth/booking-auth.component';
import { BookingPaymentComponent } from '../booking-payment/booking-payment.component';
import { BookingSuccessComponent } from '../booking-success/booking-success.component';
import { BookingUserStepComponent } from '../booking-user-step/booking-user-step.component';

@Component({
  selector: 'app-booking-process',
  imports: [
    StepsModule,
    BookingAuthComponent,
    BookingUserStepComponent,
    BookingPaymentComponent,
    BookingSuccessComponent,
  ],
  templateUrl: './booking-process.component.html',
  styleUrl: './booking-process.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingProcessComponent {
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly bookingService = inject(BookingService);
  private readonly datePipe = inject(DatePipe);
  private readonly messageService = inject(MessageService);

  public readonly room: InputSignal<RoomDto> = input.required<RoomDto>();
  public readonly dates: InputSignal<Date[]> = input.required<Date[]>();
  public readonly completed: OutputEmitterRef<void> = output<void>();

  private readonly reloadUser$ = new Subject<void>();

  protected readonly user: Signal<UserDto | null | undefined> = toSignal(
    merge(of(null), this.reloadUser$).pipe(
      switchMap((): Observable<UserDto | null> => {
        if (!this.authService.isAuthenticated()) {
          return of(null);
        }

        return this.userService.getMe();
      }),
    ),
    { initialValue: undefined },
  );

  protected readonly currentStep: WritableSignal<number> = signal<number>(
    this.authService.isAuthenticated() ? 1 : 0,
  );
  protected readonly isPaymentLoading: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly bookingResult: WritableSignal<BookingResponse | null> =
    signal<BookingResponse | null>(null);

  protected readonly stepsItems: MenuItem[] = [
    { label: 'Konto' },
    { label: 'Dane' },
    { label: 'Płatność' },
    { label: 'Podsumowanie' },
  ];

  protected readonly totalPrice: Signal<number> = computed((): number => {
    const r: RoomDto = this.room();
    const d: Date[] = this.dates();

    if (!d[0] || !d[1]) {
      return 0;
    }

    const diffTime: number = Math.abs(d[1].getTime() - d[0].getTime());
    const diffDays: number = Math.ceil(diffTime / 86400000);

    return diffDays * r.pricePerNight;
  });

  protected onAuthSuccess(): void {
    if (this.authService.isBanned()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Konto zawieszone',
        detail: 'Nie możesz dokończyć rezerwacji, ponieważ Twoje konto zostało zawieszone.',
        life: 5000,
      });

      this.completed.emit();

      return;
    }

    this.reloadUser();
    this.currentStep.set(1);
  }

  protected processPayment(success: boolean): void {
    if (!success) {
      this.handlePaymentCancellation();

      return;
    }

    const user = this.user();
    if (!user) {
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Brak danych użytkownika. Odśwież stronę.',
      });

      return;
    }

    const d: Date[] = this.dates();
    if (!d[0] || !d[1]) {
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Nieprawidłowe daty rezerwacji.',
      });

      return;
    }

    this.isPaymentLoading.set(true);
    this.executePayment(d);
  }

  protected reloadUser(): void {
    this.reloadUser$.next();
  }

  protected nextStep(): void {
    this.currentStep.set(2);
  }

  protected prevStep(): void {
    this.currentStep.set(1);
  }

  private handlePaymentCancellation(): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Płatność odrzucona',
      detail: 'Anulowałeś płatność.',
    });
  }

  private executePayment(dates: Date[]): void {
    const currentBooking = this.bookingResult();
    const booking$: Observable<BookingResponse> = currentBooking
      ? of(currentBooking)
      : this.bookingService
          .createBooking(this.createBookingRequest(dates))
          .pipe(tap((b: BookingResponse) => this.bookingResult.set(b)));

    booking$
      .pipe(
        delay(800),
        switchMap((booking: BookingResponse) => this.bookingService.payBooking(booking.id)),
      )
      .subscribe({
        next: () => {
          this.finalizePayment();
          this.isPaymentLoading.set(false);
        },
        error: () => {
          this.isPaymentLoading.set(false);
        },
      });
  }

  private createBookingRequest(dates: Date[]): BookingRequest {
    const checkIn = this.datePipe.transform(dates[0], 'yyyy-MM-dd');
    const checkOut = this.datePipe.transform(dates[1], 'yyyy-MM-dd');

    return {
      roomId: this.room().id,
      checkInDate: checkIn!,
      checkOutDate: checkOut!,
    };
  }

  private finalizePayment(): void {
    this.bookingResult.update((b) => (b ? { ...b, status: 'PAID' } : null));

    this.messageService.add({
      severity: 'success',
      summary: 'Sukces',
      detail: 'Rezerwacja opłacona.',
    });

    this.currentStep.set(3);
  }
}
