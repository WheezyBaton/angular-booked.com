import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { RoomForm } from './room/room-form';

export interface PropertyForm {
  name: FormControl<string>;
  description: FormControl<string>;
  city: FormControl<string>;
  address: FormControl<string>;
  amenities: FormControl<string[]>;
  rooms: FormArray<FormGroup<RoomForm>>;
}
