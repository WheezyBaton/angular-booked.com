import { Component, inject, resource, computed, ChangeDetectionStrategy } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { TabsModule } from 'primeng/tabs';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CustomerServiceService } from '../../services/customer-service/customer-service.service';
import { ReportsTableComponent } from '../../components/admin/reports/reports-table/reports-table.component';
import { PropertyVerificationTableComponent } from '../../components/admin/properties/property-verification-table/property-verification-table.component';
import { DecisionEvent } from '../../interfaces/shared/decision-event';

@Component({
  selector: 'app-customer-service-page',
  imports: [TabsModule, ReportsTableComponent, PropertyVerificationTableComponent],
  templateUrl: './customer-service-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerServicePageComponent {
  private readonly csService = inject(CustomerServiceService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  public readonly reportsResource = resource({
    loader: () => firstValueFrom(this.csService.getReports()),
  });

  public readonly propertiesResource = resource({
    loader: () => firstValueFrom(this.csService.getPendingProperties()),
  });

  public readonly reportsCountLabel = computed(() => {
    if (this.reportsResource.isLoading()) return '...';

    return this.reportsResource.value()?.length ?? 0;
  });

  public readonly propertiesCountLabel = computed(() => {
    if (this.propertiesResource.isLoading()) return '...';

    return this.propertiesResource.value()?.length ?? 0;
  });

  public async handleReportStatusChange(event: DecisionEvent): Promise<void> {
    try {
      await firstValueFrom(this.csService.updateReportStatus(event));

      this.messageService.add({
        severity: 'success',
        summary: 'Sukces',
        detail: `Status zgłoszenia zmieniony na ${event.decisionStatus}`,
      });

      this.reportsResource.reload();
    } catch (err) {
      console.error(err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Nie udało się zaktualizować statusu zgłoszenia.',
      });
    }
  }

  public handleBanUser(userId: number): void {
    this.confirmationService.confirm({
      message: `Czy na pewno chcesz zbanować użytkownika o ID ${userId}?`,
      header: 'Potwierdzenie blokady',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Banuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: async () => {
        try {
          await firstValueFrom(this.csService.banUser(userId, true));

          this.messageService.add({
            severity: 'success',
            summary: 'Zbanowano',
            detail: `Użytkownik ID: ${userId} został zablokowany.`,
          });

          this.reportsResource.reload();
        } catch (err) {
          console.error(err);
          this.messageService.add({
            severity: 'error',
            summary: 'Błąd',
            detail: 'Operacja banowania nie powiodła się.',
          });
        }
      },
    });
  }

  public async handlePropertyVerification(event: DecisionEvent): Promise<void> {
    try {
      await firstValueFrom(this.csService.verifyProperty(event));

      this.messageService.add({
        severity: 'success',
        summary: 'Weryfikacja zakończona',
        detail: `Obiekt został oznaczony jako: ${event.decisionStatus}`,
      });

      this.propertiesResource.reload();
    } catch (err) {
      console.error(err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Nie udało się zapisać weryfikacji obiektu.',
      });
    }
  }
}
