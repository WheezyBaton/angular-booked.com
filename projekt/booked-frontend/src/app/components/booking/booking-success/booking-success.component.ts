import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { BookingResponse } from '../../../interfaces/booking/booking-response';
import { BookingLabelPipe } from '../../../shared/ui/pipes/booking-label.pipe';
import { SeverityPipe } from '../../../shared/ui/severity/severity.pipe';

@Component({
  selector: 'app-booking-success',
  imports: [ButtonModule, TagModule, BookingLabelPipe, SeverityPipe],
  templateUrl: './booking-success.component.html',
  styleUrl: './booking-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingSuccessComponent {
  public readonly booking: InputSignal<BookingResponse> = input.required<BookingResponse>();
  public readonly closed: OutputEmitterRef<void> = output<void>();
}
