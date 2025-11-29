import { Directive } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
} from '@angular/forms';

@Directive({
  selector: '[appDateRequired]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: DateRequiredDirective,
      multi: true,
    },
  ],
})
export class DateRequiredDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    if (control.value == null || control.value === '') {
      return null;
    }
    const date = new Date(control.value);

    const currentYear = new Date().getFullYear();
    const minYear = currentYear - 100;
    const maxYear = currentYear - 18;

    const year = date.getFullYear();

    if (year < minYear || year > maxYear) {
      return { yearOutOfRange: true };
    }

    return null;
  }
}
