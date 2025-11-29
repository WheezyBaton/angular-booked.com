import { Component, EventEmitter, Input, Output } from '@angular/core';
import { User } from './../interfaces/user';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user-list',
  imports: [CommonModule],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})

export class UserListComponent {
  @Input() users: User[] = [];
  @Output() userIdToDelete: EventEmitter<String> = new EventEmitter<String>();

  removeUser(userId: String): void {
    this.userIdToDelete.emit(userId)
  }
}
