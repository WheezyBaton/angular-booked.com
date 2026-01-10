import { RoomRequest } from './room-request';

export interface PropertyRequest {
  name: string;
  description: string;
  city: string;
  address: string;
  ownerId: number;
  amenityNames: string[];
  rooms: RoomRequest[];
  photoUrls: string[];
}
