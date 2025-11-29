import { Directive } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
} from '@angular/forms';

@Directive({
  selector: '[appPostCode]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: PostCodeDirective,
      multi: true,
    },
  ],
})
export class PostCodeDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    if (control.value) {
      const valid = new RegExp('^\\d{2}-\\d{3}$').test(control.value);
      return valid ? null : { notPostCode: true };
    }
    return null;
  }
}
