import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { User } from './../user';
import { Address } from './../address';

@Component({
  selector: 'app-user-form',
  imports: [FormsModule],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
})
export class UserFormComponent {
  newUser: User = {
    id: '',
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
    },
  };

  @Output() newUserEmit: EventEmitter<User> = new EventEmitter<User>();

  onSubmit(form: NgForm): void {
    if (form.valid) {
      // Generate a simple ID (you might want to use a better method)
      this.newUser.id = Date.now().toString();
      this.newUserEmit.emit({ ...this.newUser });

      // Reset form
      form.resetForm();
      this.newUser = {
        id: '',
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
        },
      };
    }
  }
}
