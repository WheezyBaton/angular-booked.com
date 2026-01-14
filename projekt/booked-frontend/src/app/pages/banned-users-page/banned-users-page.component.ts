import { Component, inject, resource } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CustomerServiceService } from '../../services/customer-service/customer-service.service';
import { BannedUserDto } from '../../interfaces/dtos/banned-user-dto';
import { BannedUsersListComponent } from '../../components/banned-users-list/banned-users-list.component';

@Component({
  selector: 'app-banned-users-page',
  imports: [ToastModule, ConfirmDialogModule, BannedUsersListComponent, MessageModule],
  providers: [MessageService, ConfirmationService],
  templateUrl: './banned-users-page.component.html',
  styleUrl: './banned-users-page.component.scss',
})
export class BannedUsersPageComponent {
  private csService = inject(CustomerServiceService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  usersResource = resource({
    loader: () => firstValueFrom(this.csService.getBannedUsers()),
  });

  handleReload() {
    this.usersResource.reload();
  }

  handleUnban(user: BannedUserDto) {
    this.confirmationService.confirm({
      message: `Czy na pewno chcesz odblokować użytkownika ${user.firstName} ${user.lastName} (${user.email})?`,
      header: 'Potwierdzenie odblokowania',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Odblokuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-success',
      accept: async () => {
        try {
          await firstValueFrom(this.csService.banUser(user.id, false));

          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Użytkownik został odblokowany.',
          });

          this.usersResource.reload();
        } catch (err) {
          console.error(err);
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: 'Nie udało się odblokować użytkownika.',
          });
        }
      },
    });
  }
}
