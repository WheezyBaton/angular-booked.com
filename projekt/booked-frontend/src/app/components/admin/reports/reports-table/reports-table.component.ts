import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  computed,
  input,
  output,
  signal,
  WritableSignal,
  Signal,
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
import { SortSelectorComponent } from '../../../shared/ui/sort-selector/sort-selector.component';
import { SortOption } from '../../../../interfaces/shared/sort-option';
import { sortData } from '../../../../shared/utils/sort.utils';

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
    SortSelectorComponent,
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

  protected readonly selectedSort: WritableSignal<SortOption<ReportResponse> | null> = signal(null);

  protected readonly sortOptions: SortOption<ReportResponse>[] = [
    { label: 'Data: od najnowszych', value: 'date_desc', field: 'createdAt', order: -1 },
    { label: 'Data: od najstarszych', value: 'date_asc', field: 'createdAt', order: 1 },
  ];

  protected readonly sortedReports: Signal<ReportResponse[]> = computed(() => {
    return sortData(this.reports(), this.selectedSort());
  });

  protected getEvidenceUrl(photoUrl: string): string {
    return environment.url + `/uploads/` + photoUrl;
  }

  protected onDecision({ id, decisionStatus }: DecisionEvent): void {
    this.statusChange.emit({
      id,
      decisionStatus,
    });
  }
}
