import { FormControl } from '@angular/forms';
import { StarRating } from './star-rating';

export interface ReviewForm {
  readonly rating: FormControl<StarRating | null>;
  readonly comment: FormControl<string | null>;
}
