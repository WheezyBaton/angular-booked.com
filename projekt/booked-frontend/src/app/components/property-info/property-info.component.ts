import { Component, input } from '@angular/core';
import { PropertyDto } from '../../interfaces/dtos/property-dto';

@Component({
  selector: 'app-property-info',
  imports: [],
  templateUrl: './property-info.component.html',
  styleUrl: './property-info.component.scss',
})
export class PropertyInfoComponent {
  property = input.required<PropertyDto>();
}
