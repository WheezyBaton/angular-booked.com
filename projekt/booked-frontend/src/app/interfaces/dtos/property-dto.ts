import { Room } from './../room';

export interface PropertyDto {
  readonly id: number;
  readonly name: string;
  readonly description: string;
  readonly city: string;
  readonly address: string;
  readonly verificationStatus: string;
  readonly rooms: Room[];
  readonly amenities: string[];
  readonly photoUrls: string[];
}
