import { FormControl } from '@angular/forms';
import { UserRole } from '../user/role';

export interface RegisterForm {
  readonly firstName: FormControl<string | null>;
  readonly lastName: FormControl<string | null>;
  readonly email: FormControl<string | null>;
  readonly password: FormControl<string | null>;
  readonly confirmPassword: FormControl<string | null>;
  readonly role: FormControl<UserRole | null>;
}
