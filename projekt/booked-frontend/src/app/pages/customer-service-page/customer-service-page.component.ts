import { Component, inject, resource } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TabsModule } from 'primeng/tabs';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CustomerServiceService } from '../../services/customer-service/customer-service.service';
import { ReportsTableComponent } from '../../components/reports-table/reports-table.component';
import { PropertyVerificationTableComponent } from '../../components/property-verification-table/property-verification-table.component';

@Component({
  selector: 'app-customer-service-page',
  imports: [
    ToastModule,
    ConfirmDialogModule,
    TabsModule,
    ReportsTableComponent,
    PropertyVerificationTableComponent,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './customer-service-page.component.html',
})
export class CustomerServicePageComponent {
  private csService = inject(CustomerServiceService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  reportsResource = resource({
    loader: () => firstValueFrom(this.csService.getReports()),
  });

  propertiesResource = resource({
    loader: () => firstValueFrom(this.csService.getPendingProperties()),
  });

  handleReportStatusChange(event: { id: number; status: 'RESOLVED' | 'REJECTED' }) {
    this.csService.updateReportStatus(event.id, event.status).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sukces',
          detail: `Status zmieniony na ${event.status}`,
        });
        this.reportsResource.reload();
      },
      error: () =>
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się zaktualizować statusu.',
        }),
    });
  }

  handleBanUser(userId: number) {
    this.confirmationService.confirm({
      message: `Czy na pewno chcesz zbanować użytkownika o ID ${userId}?`,
      header: 'Potwierdzenie blokady',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Banuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await firstValueFrom(this.csService.banUser(userId, true));
          this.messageService.add({
            severity: 'success',
            summary: 'Zbanowano',
            detail: 'Użytkownik zablokowany.',
          });
        } catch {
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: 'Nie udało się zbanować użytkownika.',
          });
        }
      },
    });
  }

  handlePropertyVerification(event: { id: number; status: 'APPROVED' | 'REJECTED' }) {
    this.csService.verifyProperty(event.id, event.status).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Zweryfikowano',
          detail: `Obiekt ${event.status}`,
        });
        this.propertiesResource.reload();
      },
      error: () =>
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Weryfikacja nie powiodła się.',
        }),
    });
  }
}
