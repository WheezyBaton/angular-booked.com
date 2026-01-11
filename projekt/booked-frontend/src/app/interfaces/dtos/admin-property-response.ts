export interface AdminPropertyResponse {
  id: number;
  name: string;
  description: string;
  city: string;
  address: string;
  ownerId: number;
  verificationStatus: string;
  photoUrls: string[];
  amenities: string[];
}
