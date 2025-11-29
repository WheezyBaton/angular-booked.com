import { Directive } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
} from '@angular/forms';

@Directive({
  selector: '[appAllLetters]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: AllLettersDirective,
      multi: true,
    },
  ],
})
export class AllLettersDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    if (control.value) {
      const valid = new RegExp('^[a-zA-ZąęćńóśłżźĄĆĘŃÓŚŁŻŹ\\s]+$').test(control.value);
      return valid ? null : { notAllLetters: true };
    }
    return null;
  }
}
