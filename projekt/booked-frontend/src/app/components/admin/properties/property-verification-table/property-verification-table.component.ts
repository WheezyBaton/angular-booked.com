import { SlicePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { AdminPropertyResponse } from '../../../../interfaces/property/admin-property-response';
import { DecisionEvent } from '../../../../interfaces/shared/decision-event';
import { DecisionStatus } from '../../../../interfaces/shared/decision-status';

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

  public readonly verify: OutputEmitterRef<DecisionEvent> = output<DecisionEvent>();

  public onVerify(id: number, decisionStatus: DecisionStatus): void {
    const event: DecisionEvent = { id, decisionStatus };

    this.verify.emit(event);
  }
}
