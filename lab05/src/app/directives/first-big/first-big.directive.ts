import { Directive } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
} from '@angular/forms';

@Directive({
  selector: '[appFirstBig]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: FirstBigDirective,
      multi: true,
    },
  ],
})
export class FirstBigDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    if (control.value) {
      const valid = new RegExp('^[A-ZĄĆĘŃÓŚŁŻŹ].*$').test(control.value[0]);
      return valid ? null : { notFirstBig: true };
    }
    return null;
  }
}
