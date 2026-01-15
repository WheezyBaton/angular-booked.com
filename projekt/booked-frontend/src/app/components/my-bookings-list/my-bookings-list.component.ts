import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';
import { BookingResponse } from '../../interfaces/dtos/booking-response';
import { SeverityPipe } from '../../shared/ui/severity/severity.pipe';
import { BookingLabelPipe } from '../../shared/ui/pipes/booking-label.pipe';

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

  public readonly cancelBooking: OutputEmitterRef<number> = output<number>();
  public readonly report: OutputEmitterRef<number> = output<number>();
  public readonly review: OutputEmitterRef<number> = output<number>();
}
