import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CustomerServiceService } from '../../services/customer-service/customer-service.service';
import { ReportResponse } from '../../interfaces/dtos/report-response';
import { AdminPropertyResponse } from '../../interfaces/dtos/admin-property-response';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TabsModule } from 'primeng/tabs';
import { ImageModule } from 'primeng/image';
import { TooltipModule } from 'primeng/tooltip';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-customer-service-page',
  imports: [
    TableModule,
    ButtonModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    TabsModule,
    ImageModule,
    TooltipModule,
    DatePipe,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './customer-service-page.component.html',
  styleUrl: './customer-service-page.component.scss',
})
export class CustomerServicePageComponent implements OnInit {
  private csService = inject(CustomerServiceService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  environment = environment;

  reports = signal<ReportResponse[]>([]);
  pendingProperties = signal<AdminPropertyResponse[]>([]);
  isLoading = signal(false);

  ngOnInit() {
    this.loadReports();
    this.loadPendingProperties();
  }

  loadReports() {
    this.isLoading.set(true);
    this.csService.getReports().subscribe({
      next: (data) => {
        this.reports.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać zgłoszeń.',
        });
        this.isLoading.set(false);
      },
    });
  }

  updateReportStatus(reportId: number, status: 'RESOLVED' | 'REJECTED') {
    this.csService.updateReportStatus(reportId, status).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sukces',
          detail: `Status zmieniony na ${status}`,
        });
        this.loadReports();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się zaktualizować statusu.',
        });
      },
    });
  }

  banUser(userId: number) {
    if (!userId) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Błąd',
        detail: 'Nieprawidłowe ID użytkownika.',
      });
      return;
    }

    this.confirmationService.confirm({
      message: `Czy na pewno chcesz zbanować użytkownika o ID ${userId}?`,
      header: 'Potwierdzenie blokady',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Banuj',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.csService.banUser(userId, true).subscribe({
          next: () =>
            this.messageService.add({
              severity: 'success',
              summary: 'Zbanowano',
              detail: 'Użytkownik został zablokowany.',
            }),
          error: () =>
            this.messageService.add({
              severity: 'error',
              summary: 'Błąd',
              detail: 'Nie udało się zbanować użytkownika.',
            }),
        });
      },
    });
  }

  loadPendingProperties() {
    this.csService.getPendingProperties().subscribe({
      next: (data) => this.pendingProperties.set(data),
      error: () =>
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się pobrać listy obiektów.',
        }),
    });
  }

  verifyProperty(propId: number, status: 'APPROVED' | 'REJECTED') {
    this.csService.verifyProperty(propId, status).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Zweryfikowano',
          detail: `Obiekt ${status}`,
        });
        this.loadPendingProperties();
      },
      error: () =>
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Weryfikacja nie powiodła się.',
        }),
    });
  }

  getReportSeverity(status: string) {
    switch (status) {
      case 'RESOLVED':
        return 'success';
      case 'REJECTED':
        return 'danger';
      case 'PENDING':
        return 'warn';
      default:
        return 'info';
    }
  }
}
