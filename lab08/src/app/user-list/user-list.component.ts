import { Component, EventEmitter, Input, Output } from '@angular/core';
import { User } from '../interfaces/User';

@Component({
  selector: 'app-user-list',
  imports: [],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent {
  @Input() users: User[] = [];
  @Output() deleteUser = new EventEmitter<string>();
  @Output() editUser = new EventEmitter<User>();
  @Output() deleteAddress = new EventEmitter<{userId: string, addressIndex: number}>();
}
