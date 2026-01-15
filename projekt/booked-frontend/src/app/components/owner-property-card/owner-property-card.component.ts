import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
} from '@angular/core';
import { SlicePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { environment } from '../../../environments/environment';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { OwnerPropertyRoomsListComponent } from '../owner-property-rooms-list/owner-property-rooms-list.component';
import { SeverityPipe } from '../../shared/ui/severity/severity.pipe';
import { PropertyLabelPipe } from '../../shared/ui/pipes/property-label.pipe';

@Component({
  selector: 'app-owner-property-card',
  imports: [
    CardModule,
    TagModule,
    ButtonModule,
    SlicePipe,
    OwnerPropertyRoomsListComponent,
    SeverityPipe,
    PropertyLabelPipe,
  ],
  templateUrl: './owner-property-card.component.html',
  styleUrl: './owner-property-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerPropertyCardComponent {
  public readonly property: InputSignal<PropertyDto> = input.required<PropertyDto>();

  public readonly edit: OutputEmitterRef<number> = output<number>();
  public readonly manageRooms: OutputEmitterRef<number> = output<number>();

  public readonly environment: typeof environment = environment;
}
