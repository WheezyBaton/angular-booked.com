import {
  Component,
  inject,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormControl,
  FormGroup,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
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

  public readonly allReasons: ReasonOption[] = [
    { label: 'Oszustwo (Fraud)', value: 'FRAUD' },
    { label: 'Zniszczenia', value: 'DAMAGE' },
    { label: 'Niestosowne zachowanie', value: 'BEHAVIOR' },
    { label: 'Niepojawienie się (No-show)', value: 'NO_SHOW' },
    { label: 'Inne', value: 'OTHER' },
  ];

  public readonly filteredReasons: WritableSignal<ReasonOption[]> = signal<ReasonOption[]>([]);

  public readonly form: FormGroup<{
    reason: FormControl<ReasonOption | null>;
    description: FormControl<string>;
  }> = this.fb.group({
    reason: new FormControl<ReasonOption | null>(null, [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
    ]),
    description: new FormControl<string>('', {
      nonNullable: true,
      validators: [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.minLength(10)(c),
      ],
    }),
  });

  public searchReasons(event: AutoCompleteCompleteEvent): void {
    const query: string = event.query.toLowerCase();
    const filtered: ReasonOption[] = this.allReasons.filter((item: ReasonOption): boolean =>
      item.label.toLowerCase().includes(query),
    );
    this.filteredReasons.set(filtered);
  }

  public close(): void {
    this.visibleChange.emit(false);
    this.form.reset();
    this.uploadedPhotos.set([]);
  }

  public async submit(): Promise<void> {
    const bookingIdValue: number | null = this.bookingId();
    if (this.form.invalid || !bookingIdValue) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);

    const formValue = this.form.getRawValue();
    const reasonValue: string = formValue.reason?.value || 'OTHER';

    const request: ReportRequest = {
      bookingId: bookingIdValue,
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
