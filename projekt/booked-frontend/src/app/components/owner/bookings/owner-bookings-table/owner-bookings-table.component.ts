import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { BookingResponse } from '../../../../interfaces/booking/booking-response';
import { BookingLabelPipe } from '../../../../shared/ui/pipes/booking-label.pipe';
import { SeverityPipe } from '../../../../shared/ui/severity/severity.pipe';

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
  public readonly isOwnerBanned: InputSignal<boolean> = input<boolean>(false);

  public readonly confirm: OutputEmitterRef<number> = output<number>();
  public readonly complete: OutputEmitterRef<number> = output<number>();
  public readonly report: OutputEmitterRef<number> = output<number>();
}
