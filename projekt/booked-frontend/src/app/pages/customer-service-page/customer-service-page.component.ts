import { Component, inject, resource, ChangeDetectionStrategy, ResourceRef } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TabsModule } from 'primeng/tabs';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CustomerServiceService } from '../../services/customer-service/customer-service.service';
import { ReportsTableComponent } from '../../components/reports-table/reports-table.component';
import { PropertyVerificationTableComponent } from '../../components/property-verification-table/property-verification-table.component';
import { ReportResponse } from '../../interfaces/dtos/report-response';
import { AdminPropertyResponse } from '../../interfaces/dtos/admin-property-response';

@Component({
  selector: 'app-customer-service-page',
  imports: [
    ToastModule,
    ConfirmDialogModule,
    TabsModule,
    ReportsTableComponent,
    PropertyVerificationTableComponent,
  ],
  templateUrl: './customer-service-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerServicePageComponent {
  private readonly csService: CustomerServiceService = inject(CustomerServiceService);
  private readonly messageService: MessageService = inject(MessageService);
  private readonly confirmationService: ConfirmationService = inject(ConfirmationService);

  public readonly reportsResource: ResourceRef<ReportResponse[] | undefined> = resource({
    loader: async (): Promise<ReportResponse[]> =>
      await firstValueFrom(this.csService.getReports()),
  });

  public readonly propertiesResource: ResourceRef<AdminPropertyResponse[] | undefined> = resource({
    loader: async (): Promise<AdminPropertyResponse[]> =>
      await firstValueFrom(this.csService.getPendingProperties()),
  });

  public handleReportStatusChange(event: { id: number; status: 'RESOLVED' | 'REJECTED' }): void {
    this.csService.updateReportStatus(event.id, event.status).subscribe({
      next: (): void => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sukces',
          detail: `Status zmieniony na ${event.status}`,
        });
        this.reportsResource.reload();
      },
      error: (): void => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się zaktualizować statusu.',
        });
      },
    });
  }

  public handleBanUser(userId: number): void {
    this.confirmationService.confirm({
      message: `Czy na pewno chcesz zbanować użytkownika o ID ${userId}?`,
      header: 'Potwierdzenie blokady',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Banuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async (): Promise<void> => {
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

  public handlePropertyVerification(event: { id: number; status: 'APPROVED' | 'REJECTED' }): void {
    this.csService.verifyProperty(event.id, event.status).subscribe({
      next: (): void => {
        this.messageService.add({
          severity: 'success',
          summary: 'Zweryfikowano',
          detail: `Obiekt ${event.status}`,
        });
        this.propertiesResource.reload();
      },
      error: (): void => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Weryfikacja nie powiodła się.',
        });
      },
    });
  }
}
