import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReportService } from '../../services/report/report.service';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { ReportRequest } from '../../interfaces/dtos/report-request';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { InputTextModule } from 'primeng/inputtext';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { ReasonOption } from '../../interfaces/reason-option';

@Component({
  selector: 'app-report-form',
  imports: [
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    ImageUploadComponent,
    AutoCompleteModule,
    InputTextModule,
  ],
  templateUrl: './report-form.component.html',
  styleUrl: './report-form.component.scss',
})
export class ReportFormComponent {
  private fb = inject(FormBuilder);
  private reportService = inject(ReportService);
  private messageService = inject(MessageService);

  visible = input.required<boolean>();
  bookingId = input.required<number | null>();

  visibleChange = output<boolean>();
  reportSubmitted = output<void>();

  isLoading = signal(false);
  uploadedPhotos = signal<string[]>([]);

  allReasons: ReasonOption[] = [
    { label: 'Oszustwo (Fraud)', value: 'FRAUD' },
    { label: 'Zniszczenia', value: 'DAMAGE' },
    { label: 'Niestosowne zachowanie', value: 'BEHAVIOR' },
    { label: 'Niepojawienie się (No-show)', value: 'NO_SHOW' },
    { label: 'Inne', value: 'OTHER' },
  ];

  filteredReasons = signal<ReasonOption[]>([]);

  form = this.fb.group({
    reason: [null as ReasonOption | null, Validators.required],
    description: ['', [Validators.required, Validators.minLength(10)]],
  });

  searchReasons(event: AutoCompleteCompleteEvent) {
    const query = event.query.toLowerCase();
    const filtered = this.allReasons.filter((item) => item.label.toLowerCase().includes(query));
    this.filteredReasons.set(filtered);
  }

  close() {
    this.visibleChange.emit(false);
    this.form.reset();
    this.uploadedPhotos.set([]);
  }

  submit() {
    if (this.form.invalid || !this.bookingId()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);

    const formReason = this.form.get('reason')?.value;
    const reasonValue = formReason?.value || 'OTHER';

    const request: ReportRequest = {
      bookingId: this.bookingId()!,
      reason: reasonValue,
      description: this.form.get('description')?.value || '',
      photoUrls: this.uploadedPhotos(),
    };

    this.reportService.createReport(request).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Zgłoszono',
          detail: 'Twoje zgłoszenie zostało wysłane.',
        });
        this.reportSubmitted.emit();
        this.close();
      },
      error: (err: unknown) => {
        console.error(err);
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się wysłać zgłoszenia.',
        });
      },
      complete: () => this.isLoading.set(false),
    });
  }
}
