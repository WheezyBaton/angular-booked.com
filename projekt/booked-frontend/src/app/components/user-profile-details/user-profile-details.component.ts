import { Component, input, output, signal } from '@angular/core';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { UserDto } from '../../interfaces/dtos/user-dto';
import { PersonalDataEditComponent } from '../personal-data-edit/personal-data-edit.component';

@Component({
  selector: 'app-user-profile-details',
  imports: [CardModule, TagModule, ButtonModule, PersonalDataEditComponent],
  templateUrl: './user-profile-details.component.html',
  styleUrl: './user-profile-details.component.scss',
})
export class UserProfileDetailsComponent {
  user = input.required<UserDto>();
  userUpdated = output<void>();

  isEditing = signal(false);

  handleUpdateSuccess() {
    this.isEditing.set(false);
    this.userUpdated.emit();
  }

  getRoleSeverity(role: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    switch (role) {
      case 'ADMIN':
        return 'danger';
      case 'OWNER':
        return 'warn';
      case 'CLIENT':
        return 'success';
      default:
        return 'info';
    }
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'Administrator';
      case 'OWNER':
        return 'Właściciel';
      case 'CLIENT':
        return 'Klient';
      default:
        return role;
    }
  }
}
