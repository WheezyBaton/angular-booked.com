import { FormControl } from '@angular/forms';

export interface RoomForm {
  readonly name: FormControl<string | null>;
  readonly quantity: FormControl<number | null>;
  readonly capacity: FormControl<number | null>;
  readonly pricePerNight: FormControl<number | null>;
}
