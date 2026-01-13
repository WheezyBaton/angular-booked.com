import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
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
})
export class ReviewFormComponent {
  private fb = inject(FormBuilder);
  private reviewService = inject(ReviewService);
  private messageService = inject(MessageService);

  visible = input.required<boolean>();
  bookingId = input.required<number | null>();

  visibleChange = output<boolean>();
  reviewSubmitted = output<void>();

  isLoading = signal(false);
  uploadedPhotos = signal<string[]>([]);

  form = this.fb.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['', [Validators.required, Validators.minLength(10)]],
  });

  close() {
    this.visibleChange.emit(false);
    this.form.reset({ rating: 5 });
    this.uploadedPhotos.set([]);
  }

  submit() {
    if (this.form.invalid || !this.bookingId()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);

    const request: ReviewRequest = {
      bookingId: this.bookingId()!,
      rating: this.form.get('rating')?.value || 5,
      comment: this.form.get('comment')?.value || '',
      photoUrls: this.uploadedPhotos(),
    };

    this.reviewService.createReview(request).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Dziękujemy',
          detail: 'Twoja opinia została dodana.',
        });
        this.reviewSubmitted.emit();
        this.close();
      },
      error: (err) => {
        console.error(err);
        this.messageService.add({
          severity: 'error',
          summary: 'Błąd',
          detail: 'Nie udało się dodać opinii.',
        });
        this.isLoading.set(false);
      },
      complete: () => this.isLoading.set(false),
    });
  }
}
