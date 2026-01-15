import { Component, input, ChangeDetectionStrategy, InputSignal } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';

@Component({
  selector: 'app-property-basic-info',
  imports: [ReactiveFormsModule, InputTextModule, MultiSelectModule],
  templateUrl: './property-basic-info.component.html',
  styleUrl: './property-basic-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyBasicInfoComponent {
  public readonly form: InputSignal<FormGroup> = input.required<FormGroup>();
  public readonly amenitiesOptions: InputSignal<string[]> = input<string[]>([]);
  public readonly loadingAmenities: InputSignal<boolean> = input<boolean>(false);
}
