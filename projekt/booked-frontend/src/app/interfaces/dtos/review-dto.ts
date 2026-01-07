export interface ReviewDto {
  id: number;
  authorEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
  photoUrls: string[];
}
