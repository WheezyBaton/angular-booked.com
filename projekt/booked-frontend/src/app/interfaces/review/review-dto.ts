import { BaseReview } from './base-review';

export interface ReviewDto extends BaseReview {
  readonly id: number;
  readonly authorEmail: string;
  readonly createdAt: string;
}
