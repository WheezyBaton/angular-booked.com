import { Component, inject, resource, ChangeDetectionStrategy, ResourceRef } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MessageModule } from 'primeng/message';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CustomerServiceService } from '../../services/customer-service/customer-service.service';
import { UserDto } from '../../interfaces/user/user-dto';
import { BannedUsersListComponent } from '../../components/admin/users/banned-users-list/banned-users-list.component';

@Component({
  selector: 'app-banned-users-page',
  imports: [BannedUsersListComponent, MessageModule],
  templateUrl: './banned-users-page.component.html',
  styleUrl: './banned-users-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannedUsersPageComponent {
  private readonly csService: CustomerServiceService = inject(CustomerServiceService);
  private readonly messageService: MessageService = inject(MessageService);
  private readonly confirmationService: ConfirmationService = inject(ConfirmationService);

  public readonly usersResource: ResourceRef<UserDto[] | undefined> = resource({
    loader: async (): Promise<UserDto[]> => await firstValueFrom(this.csService.getBannedUsers()),
  });

  public handleReload(): void {
    this.usersResource.reload();
  }

  public handleUnban(user: UserDto): void {
    this.confirmationService.confirm({
      message: `Czy na pewno chcesz odblokować użytkownika ${user.firstName} ${user.lastName} (${user.email})?`,
      header: 'Potwierdzenie odblokowania',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Odblokuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-success',
      rejectButtonStyleClass: 'p-button-text',
      accept: async (): Promise<void> => {
        await this.executeUnban(user);
      },
    });
  }

  private async executeUnban(user: UserDto): Promise<void> {
    try {
      await firstValueFrom(this.csService.banUser(user.id, false));

      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: `Użytkownik ${user.firstName} został odblokowany.`,
        life: 3000,
      });

      this.usersResource.reload();
    } catch (err: unknown) {
      console.error('Błąd podczas odblokowywania użytkownika:', err);

      this.messageService.add({
        severity: 'error',
        summary: 'Błąd operacji',
        detail: 'Nie udało się odblokować użytkownika. Spróbuj ponownie później.',
      });
    }
  }
}
