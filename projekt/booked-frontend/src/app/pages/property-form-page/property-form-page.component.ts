import { Component, input } from '@angular/core';
import { PropertyFormComponent } from '../../components/owner/management/property-form/property-form.component';

@Component({
  selector: 'app-property-form-page',
  imports: [PropertyFormComponent],
  templateUrl: './property-form-page.component.html',
})
export class PropertyFormPageComponent {
  public readonly id = input<string>();
}
