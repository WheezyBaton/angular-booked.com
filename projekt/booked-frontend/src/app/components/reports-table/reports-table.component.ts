import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ImageModule } from 'primeng/image';
import { TooltipModule } from 'primeng/tooltip';
import { ReportResponse } from '../../interfaces/dtos/report-response';
import { environment } from '../../../environments/environment';
import { SeverityPipe } from '../../shared/ui/severity/severity.pipe';
import { ReportLabelPipe } from '../../shared/ui/pipes/report-label.pipe';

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

  public readonly statusChange: OutputEmitterRef<{ id: number; status: 'RESOLVED' | 'REJECTED' }> =
    output<{ id: number; status: 'RESOLVED' | 'REJECTED' }>();
  public readonly banUser: OutputEmitterRef<number> = output<number>();

  public readonly environment: typeof environment = environment;
}
