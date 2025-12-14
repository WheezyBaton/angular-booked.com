import { Component, OnInit } from '@angular/core';
import { UserFormComponent } from "./user-form/user-form.component";
import { UserListComponent } from "./user-list/user-list.component";
import { UserService } from './services/user.service';
import { User } from './interfaces/User';

@Component({
  selector: 'app-root',
  imports: [UserFormComponent, UserListComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  users: User[] = [];
  userToEdit: User | null = null;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.refreshList();
  }

  refreshList(): void {
    this.users = this.userService.getAllUsers();
  }

  onFormSubmitted(): void {
    this.refreshList();
    this.userToEdit = null;
  }

  onEditUser(user: User): void {
    this.userToEdit = JSON.parse(JSON.stringify(user));
  }

  onDeleteUser(id: string): void {
    this.userService.deleteUser(id);
    this.refreshList();
    if (this.userToEdit && this.userToEdit.id === id) {
      this.userToEdit = null;
    }
  }

  onDeleteAddress(event: { userId: string, addressIndex: number }): void {
    const updatedUser = this.userService.deleteUserAddress(event.userId, event.addressIndex);
    if (updatedUser) {
      this.refreshList();
      if (this.userToEdit && this.userToEdit.id === updatedUser.id) {
        this.userToEdit = { ...updatedUser };
      }
    }
  }
}
