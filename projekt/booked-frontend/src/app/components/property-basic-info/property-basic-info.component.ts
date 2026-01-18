import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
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

  protected isInvalid(controlName: string): boolean {
    const control = this.form().get(controlName);

    return !!(control?.invalid && control.touched);
  }
}
