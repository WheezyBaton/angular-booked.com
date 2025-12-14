import { FormArray, FormControl, FormGroup } from '@angular/forms';

export interface UserDataForm {
  firstName: FormControl<string | null>;
  lastName: FormControl<string | null>;
  email: FormControl<string | null>;
}

export interface AddressForm {
  street: FormControl<string | null>;
  city: FormControl<string | null>;
  postCode: FormControl<string | null>;
}

export interface UserForm {
  userData: FormGroup<UserDataForm>;
  address: FormArray<FormGroup<AddressForm>>;
}
