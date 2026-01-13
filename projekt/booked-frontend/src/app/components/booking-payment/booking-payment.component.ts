import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-booking-payment',
  imports: [CurrencyPipe, ButtonModule, DividerModule],
  templateUrl: './booking-payment.component.html',
  styleUrl: './booking-payment.component.scss',
})
export class BookingPaymentComponent {
  roomName = input.required<string>();
  totalPrice = input.required<number>();
  isLoading = input(false);

  back = output<void>();
  paymentDecision = output<boolean>();
}
