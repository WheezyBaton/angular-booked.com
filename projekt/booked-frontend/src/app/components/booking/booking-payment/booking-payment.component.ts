import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-booking-payment',
  imports: [CurrencyPipe, ButtonModule, DividerModule],
  templateUrl: './booking-payment.component.html',
  styleUrl: './booking-payment.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingPaymentComponent {
  public readonly roomName: InputSignal<string> = input.required<string>();
  public readonly totalPrice: InputSignal<number> = input.required<number>();
  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly back: OutputEmitterRef<void> = output<void>();
  public readonly paymentDecision: OutputEmitterRef<boolean> = output<boolean>();
}
