import { Component, signal } from '@angular/core';
import { UserFormComponent } from './user-form/user-form.component';
import { UserListComponent } from './user-list/user-list.component';
import { User } from './user';

@Component({
  selector: 'app-root',
  imports: [UserFormComponent, UserListComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('lab05');
  users: User[] = [];

  addNewUser(newUser: User): void {
    this.users.push({ ...newUser });
    console.log('Users array:', this.users);
  }
}
