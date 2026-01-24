import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { ReviewDto } from '../../../../interfaces/review/review-dto';

@Component({
  selector: 'app-owner-property-reviews',
  imports: [ButtonModule, RatingModule, FormsModule, DatePipe],
  templateUrl: './owner-property-reviews.component.html',
  styleUrl: './owner-property-reviews.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerPropertyReviewsComponent {
  public readonly reviews: InputSignal<ReviewDto[]> = input<ReviewDto[]>([]);
  public readonly isVisible: InputSignal<boolean> = input<boolean>(false);
  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly toggleVisibility: OutputEmitterRef<void> = output<void>();
}
