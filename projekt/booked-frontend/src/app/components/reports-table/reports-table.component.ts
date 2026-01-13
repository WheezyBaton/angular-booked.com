import { Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ImageModule } from 'primeng/image';
import { TooltipModule } from 'primeng/tooltip';
import { ReportResponse } from '../../interfaces/dtos/report-response';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-reports-table',
  imports: [TableModule, ButtonModule, TagModule, ImageModule, TooltipModule, DatePipe],
  templateUrl: './reports-table.component.html',
  styleUrl: './reports-table.component.scss',
})
export class ReportsTableComponent {
  reports = input.required<ReportResponse[]>();
  loading = input(false);

  statusChange = output<{ id: number; status: 'RESOLVED' | 'REJECTED' }>();
  banUser = output<number>();

  environment = environment;

  getSeverity(status: string) {
    switch (status) {
      case 'RESOLVED':
        return 'success';
      case 'REJECTED':
        return 'danger';
      case 'PENDING':
        return 'warn';
      default:
        return 'info';
    }
  }
}
