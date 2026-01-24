import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';
import { ChipModule } from 'primeng/chip';
import { PropertyDto } from '../../../../interfaces/property/property-dto';

@Component({
  selector: 'app-property-info',
  imports: [ChipModule],
  templateUrl: './property-info.component.html',
  styleUrl: './property-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyInfoComponent {
  public readonly property: InputSignal<PropertyDto> = input.required<PropertyDto>();
}
