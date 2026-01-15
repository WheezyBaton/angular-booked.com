import { Pipe, PipeTransform } from '@angular/core';
import { USER_ROLE_LABELS } from '../severity/severity.constants';

@Pipe({
  name: 'userLabel',
})
export class UserLabelPipe implements PipeTransform {
  public transform(role: string | undefined | null): string {
    if (!role) return '';

    return USER_ROLE_LABELS[role] ?? role;
  }
}
