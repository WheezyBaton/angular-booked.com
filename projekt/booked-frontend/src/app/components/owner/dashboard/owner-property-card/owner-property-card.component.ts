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
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { environment } from '../../../../../environments/environment';
import { PropertyDto } from '../../../../interfaces/property/property-dto';
import { PropertyLabelPipe } from '../../../../shared/ui/pipes/property-label.pipe';
import { SeverityPipe } from '../../../../shared/ui/severity/severity.pipe';
import { OwnerPropertyRoomsListComponent } from '../../rooms/owner-property-rooms-list/owner-property-rooms-list.component';

@Component({
  selector: 'app-owner-property-card',
  imports: [
    CardModule,
    TagModule,
    ButtonModule,
    TooltipModule,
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
  public readonly isOwnerBanned: InputSignal<boolean> = input<boolean>(false);

  public readonly edit: OutputEmitterRef<number> = output<number>();
  public readonly manageRooms: OutputEmitterRef<number> = output<number>();

  protected getPropertyImageUrl(photoUrl: string): string {
    return environment.url + `/uploads/` + photoUrl;
  }
}
