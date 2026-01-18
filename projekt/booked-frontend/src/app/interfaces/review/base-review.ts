import { StarRating } from './star-rating';

export interface BaseReview {
  readonly bookingId: number;
  readonly rating: StarRating;
  readonly comment: string;
  readonly photoUrls: string[];
}
