import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { UserForm, AddressForm } from '../interfaces/UserForm';
import { UserService } from '../services/user.service';
import { User } from '../interfaces/User';

@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.scss',
})
export class UserFormComponent {
  @Input() userToEdit: User | null = null;
  @Output() formSubmitted = new EventEmitter<void>();

  constructor(private userService: UserService) {}

  userFormData: FormGroup<UserForm> = new FormGroup({
    userData: new FormGroup({
      firstName: new FormControl<string | null>('', [
        Validators.required,
        Validators.minLength(3)
      ]),
      lastName: new FormControl<string | null>('', [
        Validators.required,
        Validators.minLength(3)
      ]),
      email: new FormControl<string | null>('', [
        Validators.required,
        Validators.email
      ])
    }),
    address: new FormArray<FormGroup<AddressForm>>([])
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['userToEdit']) {
      const user = changes['userToEdit'].currentValue as User | null;
      this.addressArray.clear();
      if (user) {
        user.address.forEach(() => this.addAddress());
        this.userFormData.patchValue({
          userData: user.userData,
          address: user.address
        });
      } else {
        this.userFormData.reset();
      }
    }
  }

  private createAddressGroup(): FormGroup<AddressForm> {
    return new FormGroup<AddressForm>({
      street: new FormControl<string | null>('', Validators.required),
      city: new FormControl<string | null>('', Validators.required),
      postCode: new FormControl<string | null>('', [
        Validators.required,
        Validators.pattern(/^\d{2}-\d{3}$/)
      ]),
    });
  }

  get addressArray(): FormArray<FormGroup<AddressForm>> {
    return this.userFormData.controls.address;
  }

  addAddress(): void {
    this.addressArray.push(this.createAddressGroup());
  }

  removeAddress(index: number): void {
    this.addressArray.removeAt(index);
  }

  confirmUser(): void {
    if (this.userFormData.invalid) return;
    const formValue = this.userFormData.getRawValue();
    const userData = {
      firstName: formValue.userData.firstName!,
      lastName: formValue.userData.lastName!,
      email: formValue.userData.email!
    };
    const addresses = formValue.address.map(addr => ({
      street: addr.street!,
      city: addr.city!,
      postCode: addr.postCode!
    }));
    if (this.userToEdit) {
      this.userService.editUser(this.userToEdit.id, userData, addresses);
    } else {
      this.userService.saveUser(userData, addresses);
    }
    this.userFormData.reset();
    this.addressArray.clear();
    this.formSubmitted.emit();
  }
}
