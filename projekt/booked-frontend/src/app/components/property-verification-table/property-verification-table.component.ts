import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyVerificationTableComponent {
  public readonly properties: InputSignal<AdminPropertyResponse[]> =
    input.required<AdminPropertyResponse[]>();
  public readonly loading: InputSignal<boolean> = input<boolean>(false);

  public readonly verify: OutputEmitterRef<{ id: number; status: 'APPROVED' | 'REJECTED' }> =
    output<{ id: number; status: 'APPROVED' | 'REJECTED' }>();
}
