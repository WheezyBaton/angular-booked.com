import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  ValidationErrors,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AutoCompleteCompleteEvent, AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { firstValueFrom } from 'rxjs';
import { BaseReport } from '../../../../interfaces/report/base-report';
import { ReasonOption } from '../../../../interfaces/report/reason-option';
import { ReportService } from '../../../../services/report/report.service';
import { ImageUploadComponent } from '../../ui/image-upload/image-upload.component';
import { ReportForm } from '../../../../interfaces/report/report-form';
import { ReportReason } from '../../../../interfaces/report/report-reason';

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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportFormComponent {
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly reportService: ReportService = inject(ReportService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly visible: InputSignal<boolean> = input.required<boolean>();
  public readonly bookingId: InputSignal<number | null> = input.required<number | null>();

  public readonly visibleChange: OutputEmitterRef<boolean> = output<boolean>();
  public readonly reportSubmitted: OutputEmitterRef<void> = output<void>();

  public readonly isLoading: WritableSignal<boolean> = signal<boolean>(false);
  public readonly uploadedPhotos: WritableSignal<string[]> = signal<string[]>([]);
  public readonly filteredReasons: WritableSignal<ReasonOption[]> = signal<ReasonOption[]>([]);

  public readonly allReasons: ReasonOption[] = [
    { label: 'Oszustwo (Fraud)', value: 'FRAUD' },
    { label: 'Zniszczenia', value: 'DAMAGE' },
    { label: 'Niestosowne zachowanie', value: 'BEHAVIOR' },
    { label: 'Niepojawienie się (No-show)', value: 'NO_SHOW' },
    { label: 'Inne', value: 'OTHER' },
  ];

  public readonly form: FormGroup<ReportForm> = this.fb.group({
    reason: this.fb.control<ReasonOption | null>(
      null,
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
    ),
    description: this.fb.control<string | null>('', [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
      (c: AbstractControl): ValidationErrors | null => Validators.minLength(10)(c),
    ]),
  });

  public searchReasons(event: AutoCompleteCompleteEvent): void {
    const query = event.query.toLowerCase();
    const filtered = this.allReasons.filter((item) => item.label.toLowerCase().includes(query));

    this.filteredReasons.set(filtered);
  }

  public close(): void {
    this.visibleChange.emit(false);
    this.form.reset();
    this.uploadedPhotos.set([]);
  }

  public async submit(): Promise<void> {
    const bookingIdValue = this.bookingId();

    if (this.form.invalid || !bookingIdValue) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);

    const { reason, description } = this.form.getRawValue();

    const request: BaseReport = {
      bookingId: bookingIdValue,
      reason: reason!.value as ReportReason,
      description: description || '',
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
    } catch (err: unknown) {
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
