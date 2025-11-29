import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { User } from './../interfaces/user';
import { v4 as uuidv4 } from 'uuid';
import { AllLettersDirective } from '../directives/all-letters/all-letters.directive';
import { FirstBigDirective } from '../directives/first-big/first-big.directive';
import { NineCharactersDirective } from '../directives/nine-characters/nine-characters.directive';
import { DateRequiredDirective } from '../directives/date-required/date-required.directive';
import { PostCodeDirective } from '../directives/post-code/post-code.directive';
import { ValidatorsMessageComponent } from '../validators-message/validators-message.component';

@Component({
  selector: 'app-user-form',
  imports: [FormsModule, AllLettersDirective, ValidatorsMessageComponent, FirstBigDirective, NineCharactersDirective, DateRequiredDirective, PostCodeDirective],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
})

export class UserFormComponent {
  newUser: User = this.createEmptyUser();
  private createEmptyUser(): User {
    return {
      id: uuidv4(),
      name: '',
      surname: '',
      phoneNumber: '',
      birthDate: '',
      address: {
        street: '',
        homeNumber: '',
        flatNumber: '',
        postCode: '',
        city: '',
      }
    };
  }

  @Output() newUserEmit: EventEmitter<User> = new EventEmitter<User>();

  onSubmit(form: NgForm): void {
    if (form.valid) {
      this.newUserEmit.emit({ ...this.newUser });
      this.newUser = this.createEmptyUser();
      form.resetForm();
    }
  }
}
