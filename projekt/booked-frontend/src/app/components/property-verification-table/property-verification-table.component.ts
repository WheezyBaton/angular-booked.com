import { Component, input, output } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AdminPropertyResponse } from '../../interfaces/dtos/admin-property-response';

@Component({
  selector: 'app-property-verification-table',
  imports: [TableModule, ButtonModule, TagModule, SlicePipe],
  templateUrl: './property-verification-table.component.html',
  styleUrl: './property-verification-table.component.scss',
})
export class PropertyVerificationTableComponent {
  properties = input.required<AdminPropertyResponse[]>();
  loading = input(false);

  verify = output<{ id: number; status: 'APPROVED' | 'REJECTED' }>();
}
