export interface ReviewRequest {
  bookingId: number;
  rating: number;
  comment: string;
  photoUrls: string[];
}
