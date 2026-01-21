export interface SearchState {
  readonly location?: string;
  readonly dates: Date[] | null;
  readonly guests: number;
  readonly roomCount: number;
  readonly amenities: string[];
  readonly minPrice?: number;
  readonly maxPrice?: number;
}
