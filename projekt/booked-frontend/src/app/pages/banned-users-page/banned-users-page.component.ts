import { Component, inject, resource, ChangeDetectionStrategy, ResourceRef } from '@angular/core';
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
  templateUrl: './banned-users-page.component.html',
  styleUrl: './banned-users-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService, ConfirmationService],
})
export class BannedUsersPageComponent {
  private readonly csService: CustomerServiceService = inject(CustomerServiceService);
  private readonly messageService: MessageService = inject(MessageService);
  private readonly confirmationService: ConfirmationService = inject(ConfirmationService);

  public readonly usersResource: ResourceRef<BannedUserDto[] | undefined> = resource({
    loader: async (): Promise<BannedUserDto[]> =>
      await firstValueFrom(this.csService.getBannedUsers()),
  });

  public handleReload(): void {
    this.usersResource.reload();
  }

  public handleUnban(user: BannedUserDto): void {
    this.confirmationService.confirm({
      message: `Czy na pewno chcesz odblokować użytkownika ${user.firstName} ${user.lastName} (${user.email})?`,
      header: 'Potwierdzenie odblokowania',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Odblokuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-success',
      accept: async (): Promise<void> => {
        try {
          await firstValueFrom(this.csService.banUser(user.id, false));

          this.messageService.add({
            severity: 'success',
            summary: 'Sukces',
            detail: 'Użytkownik został odblokowany.',
          });

          this.usersResource.reload();
        } catch (err: unknown) {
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
