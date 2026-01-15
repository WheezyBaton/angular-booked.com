import { Pipe, PipeTransform } from '@angular/core';
import { REPORT_STATUS_LABELS } from '../severity/severity.constants';

@Pipe({
  name: 'reportLabel',
})
export class ReportLabelPipe implements PipeTransform {
  public transform(status: string | undefined | null): string {
    if (!status) return '';

    return REPORT_STATUS_LABELS[status] ?? status;
  }
}
