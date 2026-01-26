import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { BookingResponse } from '../../../../interfaces/booking/booking-response';
import { BookingLabelPipe } from '../../../../shared/ui/pipes/booking-label.pipe';
import { SeverityPipe } from '../../../../shared/ui/severity/severity.pipe';

@Component({
  selector: 'app-my-bookings-list',
  imports: [
    TableModule,
    ButtonModule,
    TagModule,
    TooltipModule,
    CardModule,
    RouterModule,
    DatePipe,
    CurrencyPipe,
    SeverityPipe,
    BookingLabelPipe,
  ],
  templateUrl: './my-bookings-list.component.html',
  styleUrl: './my-bookings-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyBookingsListComponent {
  public readonly bookings: InputSignal<BookingResponse[]> = input.required<BookingResponse[]>();
  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);
  public readonly isBanned: InputSignal<boolean> = input<boolean>(false);

  public readonly cancelBooking: OutputEmitterRef<number> = output<number>();
  public readonly report: OutputEmitterRef<number> = output<number>();
  public readonly review: OutputEmitterRef<number> = output<number>();
}
