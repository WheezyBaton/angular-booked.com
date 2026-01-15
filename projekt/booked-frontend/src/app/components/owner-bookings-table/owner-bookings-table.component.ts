import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { BookingResponse } from '../../interfaces/dtos/booking-response';
import { SeverityPipe } from '../../shared/ui/severity/severity.pipe';
import { BookingLabelPipe } from '../../shared/ui/pipes/booking-label.pipe';

@Component({
  selector: 'app-owner-bookings-table',
  imports: [
    TableModule,
    ButtonModule,
    TagModule,
    TooltipModule,
    CurrencyPipe,
    DatePipe,
    SeverityPipe,
    BookingLabelPipe,
  ],
  templateUrl: './owner-bookings-table.component.html',
  styleUrl: './owner-bookings-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerBookingsTableComponent {
  public readonly bookings: InputSignal<BookingResponse[]> = input.required<BookingResponse[]>();

  public readonly confirm: OutputEmitterRef<number> = output<number>();
  public readonly complete: OutputEmitterRef<number> = output<number>();
  public readonly report: OutputEmitterRef<number> = output<number>();
}
