import { Component, input } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';

@Component({
  selector: 'app-property-basic-info',
  imports: [ReactiveFormsModule, InputTextModule, MultiSelectModule],
  templateUrl: './property-basic-info.component.html',
  styleUrl: './property-basic-info.component.scss',
})
export class PropertyBasicInfoComponent {
  form = input.required<FormGroup>();
  amenitiesOptions = input<string[]>([]);
  loadingAmenities = input(false);
}
