export interface SearchCriteria {
  location: string;
  dates: Date[] | undefined;
  guests: {
    adults: number;
    children: number;
    rooms: number;
  };
  timestamp: number;
}
