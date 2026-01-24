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
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { RatingModule } from 'primeng/rating';
import { finalize } from 'rxjs';
import { BaseReview } from '../../../../interfaces/review/base-review';
import { ReviewService } from '../../../../services/review/review.service';
import { ImageUploadComponent } from '../../ui/image-upload/image-upload.component';
import { ReviewForm } from '../../../../interfaces/review/review-form';
import { StarRating } from '../../../../interfaces/review/star-rating';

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

  public readonly form: FormGroup<ReviewForm> = this.fb.group({
    rating: this.fb.control<StarRating | null>(5, [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
      (c: AbstractControl): ValidationErrors | null => Validators.min(1)(c),
      (c: AbstractControl): ValidationErrors | null => Validators.max(5)(c),
    ]),
    comment: this.fb.control<string | null>('', [
      (c: AbstractControl): ValidationErrors | null => Validators.required(c),
      (c: AbstractControl): ValidationErrors | null => Validators.minLength(10)(c),
    ]),
  });

  public close(): void {
    this.visibleChange.emit(false);
    this.form.reset({ rating: 5 });
    this.uploadedPhotos.set([]);
  }

  public submit(): void {
    const bookingIdValue = this.bookingId();

    if (this.form.invalid || !bookingIdValue) {
      this.form.markAllAsTouched();

      return;
    }

    this.isLoading.set(true);

    const raw = this.form.getRawValue();

    const request: BaseReview = {
      bookingId: bookingIdValue,
      rating: raw.rating as StarRating,
      comment: raw.comment || '',
      photoUrls: this.uploadedPhotos(),
    };

    this.reviewService
      .createReview(request)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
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
        },
      });
  }
}
