export interface SortOption<T = Record<string, unknown>> {
  label: string;
  value: string;
  field: keyof T;
  order: number;
}
