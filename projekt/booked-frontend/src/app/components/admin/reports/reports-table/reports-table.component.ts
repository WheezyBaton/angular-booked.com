import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ImageModule } from 'primeng/image';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { environment } from '../../../../../environments/environment';
import { ReportResponse } from '../../../../interfaces/report/report-response';
import { ReportLabelPipe } from '../../../../shared/ui/pipes/report-label.pipe';
import { SeverityPipe } from '../../../../shared/ui/severity/severity.pipe';
import { DecisionEvent } from '../../../../interfaces/shared/decision-event';
import { DecisionStatus } from '../../../../interfaces/shared/decision-status';

@Component({
  selector: 'app-reports-table',
  imports: [
    TableModule,
    ButtonModule,
    TagModule,
    ImageModule,
    TooltipModule,
    DatePipe,
    SeverityPipe,
    ReportLabelPipe,
  ],
  templateUrl: './reports-table.component.html',
  styleUrl: './reports-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsTableComponent {
  public readonly reports: InputSignal<ReportResponse[]> = input.required<ReportResponse[]>();
  public readonly loading: InputSignal<boolean> = input<boolean>(false);

  public readonly statusChange: OutputEmitterRef<DecisionEvent> = output<DecisionEvent>();

  public readonly banUser: OutputEmitterRef<number> = output<number>();

  protected getEvidenceUrl(photoUrl: string): string {
    return environment.url + `/uploads/` + photoUrl;
  }

  protected onDecision(id: number, decisionStatus: DecisionStatus): void {
    this.statusChange.emit({
      id,
      decisionStatus: decisionStatus,
    });
  }
}
