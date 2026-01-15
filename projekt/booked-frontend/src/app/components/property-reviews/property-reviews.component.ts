import { Component, input, ChangeDetectionStrategy, InputSignal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { ReviewDto } from '../../interfaces/dtos/review-dto';

@Component({
  selector: 'app-property-reviews',
  imports: [DatePipe],
  templateUrl: './property-reviews.component.html',
  styleUrl: './property-reviews.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyReviewsComponent {
  public readonly reviews: InputSignal<ReviewDto[]> = input<ReviewDto[]>([]);
  public readonly environment: typeof environment = environment;
}
