import { Component, input, output, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { BannedUserDto } from '../../interfaces/dtos/banned-user-dto';

@Component({
  selector: 'app-banned-users-list',
  imports: [
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CheckboxModule,
    TagModule,
    CardModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
  ],
  templateUrl: './banned-users-list.component.html',
  styleUrl: './banned-users-list.component.scss',
})
export class BannedUsersListComponent {
  users = input.required<BannedUserDto[]>();
  isLoading = input(false);

  reload = output<void>();
  unbanAction = output<BannedUserDto>();

  searchText = signal('');
  filterClient = signal(false);
  filterOwner = signal(false);

  filteredUsers = computed(() => {
    const rawUsers = this.users();
    const text = this.searchText().toLowerCase();
    const showClients = this.filterClient();
    const showOwners = this.filterOwner();
    const showAllRoles = !showClients && !showOwners;

    return rawUsers.filter((user) => {
      const matchesText =
        user.firstName.toLowerCase().includes(text) ||
        user.lastName.toLowerCase().includes(text) ||
        user.email.toLowerCase().includes(text);

      const matchesRole =
        showAllRoles ||
        (showClients && user.role === 'CLIENT') ||
        (showOwners && user.role === 'OWNER');

      return matchesText && matchesRole;
    });
  });

  getRoleSeverity(role: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    switch (role) {
      case 'OWNER':
        return 'warn';
      case 'CLIENT':
        return 'info';
      case 'ADMIN':
        return 'danger';
      default:
        return 'secondary';
    }
  }
}
