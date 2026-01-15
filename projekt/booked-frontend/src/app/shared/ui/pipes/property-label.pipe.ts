import { Pipe, PipeTransform } from '@angular/core';
import { PROPERTY_STATUS_LABELS } from '../severity/severity.constants';

@Pipe({
  name: 'propertyLabel',
})
export class PropertyLabelPipe implements PipeTransform {
  public transform(status: string | undefined | null): string {
    if (!status) return '';

    return PROPERTY_STATUS_LABELS[status] ?? status;
  }
}
