import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { ReviewDto } from '../../../../interfaces/review/review-dto';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-property-reviews',
  imports: [ButtonModule, RatingModule, FormsModule, DatePipe],
  templateUrl: './property-reviews.component.html',
  styleUrl: './property-reviews.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyReviewsComponent {
  public readonly reviews: InputSignal<ReviewDto[]> = input<ReviewDto[]>([]);
  public readonly isVisible: InputSignal<boolean> = input<boolean>(false);
  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly toggleVisibility: OutputEmitterRef<void> = output<void>();

  protected getReviewImageUrl(photoUrl: string): string {
    return `${environment.url}/uploads/${photoUrl}`;
  }
}
