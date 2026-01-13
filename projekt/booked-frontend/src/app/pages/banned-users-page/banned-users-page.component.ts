import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CustomerServiceService } from '../../services/customer-service/customer-service.service';
import { BannedUserDto } from '../../interfaces/dtos/banned-user-dto';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-banned-users-page',
  imports: [
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CheckboxModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    CardModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './banned-users-page.component.html',
  styleUrl: './banned-users-page.component.scss',
})
export class BannedUsersPageComponent implements OnInit {
  private csService = inject(CustomerServiceService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  users = signal<BannedUserDto[]>([]);
  isLoading = signal(false);
  searchText = signal('');
  filterClient = signal(false);
  filterOwner = signal(false);

  filteredUsers = computed(() => {
    const text = this.searchText().toLowerCase();
    const showClients = this.filterClient();
    const showOwners = this.filterOwner();
    const showAllRoles = !showClients && !showOwners;

    return this.users().filter((user) => {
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

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading.set(true);
    this.csService.getBannedUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać listy zbanowanych użytkowników.',
        });
        this.isLoading.set(false);
      },
    });
  }

  unbanUser(user: BannedUserDto) {
    this.confirmationService.confirm({
      message: `Czy na pewno chcesz odblokować użytkownika ${user.firstName} ${user.lastName} (${user.email})?`,
      header: 'Potwierdzenie odblokowania',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Odblokuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-success',
      accept: () => {
        this.csService.banUser(user.id, false).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sukces',
              detail: 'Użytkownik został odblokowany.',
            });
            this.loadUsers();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Błąd',
              detail: 'Nie udało się odblokować użytkownika.',
            });
          },
        });
      },
    });
  }

  getRoleSeverity(
    role: string,
  ): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | undefined {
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
