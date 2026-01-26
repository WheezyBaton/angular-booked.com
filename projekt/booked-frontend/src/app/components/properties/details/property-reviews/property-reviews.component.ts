import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
  WritableSignal,
  InputSignal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { firstValueFrom } from 'rxjs';
import { ReviewDto } from '../../../../interfaces/review/review-dto';
import { environment } from '../../../../../environments/environment';
import { PropertyService } from '../../../../services/property/property.service';

@Component({
  selector: 'app-property-reviews',
  imports: [ButtonModule, RatingModule, FormsModule, DatePipe],
  templateUrl: './property-reviews.component.html',
  styleUrl: './property-reviews.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyReviewsComponent {
  private readonly propertyService = inject(PropertyService);
  public readonly propertyId: InputSignal<number> = input.required<number>();

  protected readonly reviews: WritableSignal<ReviewDto[] | undefined> = signal(undefined);
  protected readonly isVisible: WritableSignal<boolean> = signal(false);
  protected readonly isLoading: WritableSignal<boolean> = signal(false);

  protected getReviewImageUrl(photoUrl: string): string {
    return `${environment.url}/uploads/${photoUrl}`;
  }

  protected async toggleVisibility(): Promise<void> {
    this.isVisible.update((val) => !val);

    if (this.isVisible() && this.reviews() === undefined) {
      this.isLoading.set(true);
      try {
        const reviews = await firstValueFrom(this.propertyService.getReviews(this.propertyId()));
        this.reviews.set(reviews);
      } finally {
        this.isLoading.set(false);
      }
    }
  }
}
