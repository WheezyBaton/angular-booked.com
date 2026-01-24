import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, InputSignal } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { ReviewDto } from '../../../../interfaces/review/review-dto';

@Component({
  selector: 'app-property-reviews',
  imports: [DatePipe],
  templateUrl: './property-reviews.component.html',
  styleUrl: './property-reviews.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyReviewsComponent {
  public readonly reviews: InputSignal<ReviewDto[]> = input.required<ReviewDto[]>();

  protected getReviewImageUrl(photoUrl: string): string {
    return environment.url + `/uploads/` + photoUrl;
  }
}
