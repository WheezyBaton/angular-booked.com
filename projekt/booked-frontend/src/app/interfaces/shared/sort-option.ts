import { PropertyDto } from '../property/property-dto';

export interface SortOption {
  label: string;
  value: string;
  field: keyof PropertyDto;
  order: number;
}
