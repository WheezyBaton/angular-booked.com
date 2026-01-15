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
  FormGroup,
  FormControl,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { ReviewService } from '../../services/review/review.service';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RatingModule } from 'primeng/rating';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { ReviewRequest } from '../../interfaces/dtos/review-request';

@Component({
  selector: 'app-review-form',
  imports: [
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    RatingModule,
    ImageUploadComponent,
  ],
  templateUrl: './review-form.component.html',
  styleUrl: './review-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewFormComponent {
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly reviewService: ReviewService = inject(ReviewService);
  private readonly messageService: MessageService = inject(MessageService);

  public readonly visible: InputSignal<boolean> = input.required<boolean>();
  public readonly bookingId: InputSignal<number | null> = input.required<number | null>();

  public readonly visibleChange: OutputEmitterRef<boolean> = output<boolean>();
  public readonly reviewSubmitted: OutputEmitterRef<void> = output<void>();

  public readonly isLoading: WritableSignal<boolean> = signal<boolean>(false);
  public readonly uploadedPhotos: WritableSignal<string[]> = signal<string[]>([]);

  public readonly form: FormGroup<{
    rating: FormControl<number>;
    comment: FormControl<string>;
  }> = this.fb.group({
    rating: new FormControl<number>(5, {
      nonNullable: true,
      validators: [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.min(1)(c),
        (c: AbstractControl): ValidationErrors | null => Validators.max(5)(c),
      ],
    }),
    comment: new FormControl<string>('', {
      nonNullable: true,
      validators: [
        (c: AbstractControl): ValidationErrors | null => Validators.required(c),
        (c: AbstractControl): ValidationErrors | null => Validators.minLength(10)(c),
      ],
    }),
  });

  public close(): void {
    this.visibleChange.emit(false);
    this.form.reset({ rating: 5 });
    this.uploadedPhotos.set([]);
  }

  public submit(): void {
    const bookingIdValue: number | null = this.bookingId();
    if (this.form.invalid || !bookingIdValue) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);

    const formValue = this.form.getRawValue();
    const request: ReviewRequest = {
      bookingId: bookingIdValue,
      rating: formValue.rating,
      comment: formValue.comment,
      photoUrls: this.uploadedPhotos(),
    };

    this.reviewService.createReview(request).subscribe({
      next: (): void => {
        this.messageService.add({
          severity: 'success',
          summary: 'Dziękujemy',
          detail: 'Twoja opinia została dodana.',
        });
        this.reviewSubmitted.emit();
        this.close();
      },
      error: (err: unknown): void => {
        console.error(err);
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się dodać opinii.',
        });
        this.isLoading.set(false);
      },
      complete: (): void => {
        this.isLoading.set(false);
      },
    });
  }
}
