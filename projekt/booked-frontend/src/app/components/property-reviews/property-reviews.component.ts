import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { ReviewDto } from '../../interfaces/dtos/review-dto';

@Component({
  selector: 'app-property-reviews',
  imports: [DatePipe],
  templateUrl: './property-reviews.component.html',
  styleUrl: './property-reviews.component.scss',
})
export class PropertyReviewsComponent {
  reviews = input<ReviewDto[]>([]);
  environment = environment;
}
