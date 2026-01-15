import { PrimeNgSeverity } from './severity.types';

export function getSeverity(
  key: string,
  map: Record<string, PrimeNgSeverity>,
  fallback: PrimeNgSeverity = 'secondary',
): PrimeNgSeverity {
  return map[key] ?? fallback;
}
