export interface SearchState {
  dates: Date[] | null;
  guests: number;
  rooms: number;
  amenities: string[];
  location?: string;
}
