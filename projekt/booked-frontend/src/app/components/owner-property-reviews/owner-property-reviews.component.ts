import { Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { ReviewDto } from '../../interfaces/dtos/review-dto';

@Component({
  selector: 'app-owner-property-reviews',
  imports: [ButtonModule, RatingModule, FormsModule, DatePipe],
  templateUrl: './owner-property-reviews.component.html',
  styleUrl: './owner-property-reviews.component.scss',
})
export class OwnerPropertyReviewsComponent {
  reviews = input<ReviewDto[]>([]);
  isVisible = input(false);
  isLoading = input(false);

  toggleVisibility = output<void>();
}
