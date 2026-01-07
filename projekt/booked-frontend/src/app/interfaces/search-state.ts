export interface SearchState {
  dates: Date[] | null;
  adults: number;
  children: number;
  rooms: number;
  amenities: string[];
  location?: string;
}
