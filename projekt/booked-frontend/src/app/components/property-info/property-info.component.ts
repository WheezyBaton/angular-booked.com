import { Component, input, ChangeDetectionStrategy, InputSignal } from '@angular/core';
import { PropertyDto } from '../../interfaces/dtos/property-dto';

@Component({
  selector: 'app-property-info',
  imports: [],
  templateUrl: './property-info.component.html',
  styleUrl: './property-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyInfoComponent {
  public readonly property: InputSignal<PropertyDto> = input.required<PropertyDto>();
}
