import { Directive } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
} from '@angular/forms';

@Directive({
  selector: '[appNineCharacters]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: NineCharactersDirective,
      multi: true,
    },
  ],
})
export class NineCharactersDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    if (control.value) {
      const valid = new RegExp('^[0-9]{9}$').test(control.value);
      return valid ? null : { notNineCharacters: true };
    }
    return null;
  }
}
