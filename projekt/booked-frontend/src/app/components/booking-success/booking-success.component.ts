import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { BookingResponse } from '../../interfaces/dtos/booking-response';

@Component({
  selector: 'app-booking-success',
  imports: [ButtonModule, TagModule],
  templateUrl: './booking-success.component.html',
  styleUrl: './booking-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingSuccessComponent {
  public readonly booking: InputSignal<BookingResponse> = input.required<BookingResponse>();
  public readonly closed: OutputEmitterRef<void> = output<void>();
}
