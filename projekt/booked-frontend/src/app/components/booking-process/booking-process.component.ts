import {
  Component,
  inject,
  input,
  output,
  signal,
  computed,
  resource,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
  ResourceRef,
  WritableSignal,
  Signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { StepsModule } from 'primeng/steps';
import { MessageService, MenuItem } from 'primeng/api';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth/auth.service';
import { UserService } from '../../services/user/user.service';
import { BookingService } from '../../services/booking/booking.service';
import { Room } from '../../interfaces/room';
import { BookingRequest } from '../../interfaces/dtos/booking-request';
import { BookingResponse } from '../../interfaces/dtos/booking-response';
import { UserDto } from '../../interfaces/dtos/user-dto';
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
  templateUrl: './booking-process.component.html',
  styleUrl: './booking-process.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingProcessComponent {
  private readonly authService: AuthService = inject(AuthService);
  private readonly userService: UserService = inject(UserService);
  private readonly bookingService: BookingService = inject(BookingService);
  private readonly datePipe: DatePipe = inject(DatePipe);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly room: InputSignal<Room> = input.required<Room>();
  public readonly dates: InputSignal<Date[]> = input.required<Date[]>();
  public readonly completed: OutputEmitterRef<void> = output<void>();

  public readonly userResource: ResourceRef<UserDto | null | undefined> = resource({
    loader: async (): Promise<UserDto | null> => {
      if (!this.authService.isLoggedIn()) {
        return null;
      }

      return await firstValueFrom(this.userService.getMe());
    },
  });

  public readonly currentStep: WritableSignal<number> = signal<number>(
    this.authService.isLoggedIn() ? 1 : 0,
  );
  public readonly isPaymentLoading: WritableSignal<boolean> = signal<boolean>(false);
  public readonly bookingResult: WritableSignal<BookingResponse | null> =
    signal<BookingResponse | null>(null);

  public readonly stepsItems: MenuItem[] = [
    { label: 'Konto' },
    { label: 'Dane' },
    { label: 'Płatność' },
    { label: 'Podsumowanie' },
  ];

  public readonly totalPrice: Signal<number> = computed((): number => {
    const r: Room = this.room();
    const d: Date[] = this.dates();

    if (!d[0] || !d[1]) {
      return 0;
    }

    const diffTime: number = Math.abs(d[1].getTime() - d[0].getTime());
    const diffDays: number = Math.ceil(diffTime / 86400000);

    return diffDays * r.pricePerNight;
  });

  public onAuthSuccess(): void {
    this.userResource.reload();
    this.currentStep.set(1);
  }

  public async processPayment(success: boolean): Promise<void> {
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
      const user: UserDto | null | undefined = this.userResource.value();
      if (!user) {
        throw new Error('Brak danych użytkownika');
      }

      const d: Date[] = this.dates();

      const bookingReq: BookingRequest = {
        userId: user.id,
        roomId: this.room().id,
        checkInDate: this.datePipe.transform(d[0], 'yyyy-MM-dd')!,
        checkOutDate: this.datePipe.transform(d[1], 'yyyy-MM-dd')!,
      };

      let booking: BookingResponse | null = this.bookingResult();
      if (!booking) {
        booking = await firstValueFrom(this.bookingService.createBooking(bookingReq));
        this.bookingResult.set(booking);
      }

      await new Promise((resolve): number => window.setTimeout(resolve, 800));
      await firstValueFrom(this.bookingService.payBooking(booking.id));

      this.bookingResult.update((b: BookingResponse | null): BookingResponse | null =>
        b ? { ...b, status: 'PAID' } : null,
      );

      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: 'Rezerwacja opłacona.',
      });

      this.currentStep.set(3);
    } catch (err: unknown) {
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
