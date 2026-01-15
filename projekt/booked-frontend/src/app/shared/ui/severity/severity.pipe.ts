import { Pipe, PipeTransform } from '@angular/core';
import { PrimeNgSeverity } from './severity.types';
import { ROLE_SEVERITY_MAP, STATUS_SEVERITY_MAP } from './severity.constants';
import { getSeverity } from './severity.utils';

@Pipe({
  name: 'severity',
})
export class SeverityPipe implements PipeTransform {
  public transform(value: string | undefined, type: 'role' | 'status'): PrimeNgSeverity {
    if (!value) {
      return 'secondary';
    }

    const map: Record<string, PrimeNgSeverity> =
      type === 'role' ? ROLE_SEVERITY_MAP : STATUS_SEVERITY_MAP;

    return getSeverity(value, map);
  }
}
