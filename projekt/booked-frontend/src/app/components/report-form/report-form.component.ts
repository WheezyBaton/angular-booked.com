import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, FormControl } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { AutoCompleteModule, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ReportService } from '../../services/report/report.service';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { ReportRequest } from '../../interfaces/dtos/report-request';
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

  readonly allReasons: ReasonOption[] = [
    { label: 'Oszustwo (Fraud)', value: 'FRAUD' },
    { label: 'Zniszczenia', value: 'DAMAGE' },
    { label: 'Niestosowne zachowanie', value: 'BEHAVIOR' },
    { label: 'Niepojawienie się (No-show)', value: 'NO_SHOW' },
    { label: 'Inne', value: 'OTHER' },
  ];

  filteredReasons = signal<ReasonOption[]>([]);

  form = this.fb.group({
    reason: new FormControl<ReasonOption | null>(null, Validators.required),
    description: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10)],
    }),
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

  async submit() {
    if (this.form.invalid || !this.bookingId()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);

    const formValue = this.form.getRawValue();
    const reasonValue = formValue.reason?.value || 'OTHER';

    const request: ReportRequest = {
      bookingId: this.bookingId()!,
      reason: reasonValue,
      description: formValue.description,
      photoUrls: this.uploadedPhotos(),
    };

    try {
      await firstValueFrom(this.reportService.createReport(request));

      this.messageService.add({
        severity: 'success',
        summary: 'Zgłoszono',
        detail: 'Twoje zgłoszenie zostało wysłane.',
      });

      this.reportSubmitted.emit();
      this.close();
    } catch (err) {
      console.error(err);
      this.messageService.add({
        severity: 'error',
        summary: 'Błąd',
        detail: 'Nie udało się wysłać zgłoszenia.',
      });
    } finally {
      this.isLoading.set(false);
    }
  }
}
