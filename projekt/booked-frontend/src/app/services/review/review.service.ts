import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReviewRequest } from '../../interfaces/dtos/review-request';
import { ReviewDto } from '../../interfaces/dtos/review-dto';

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  private readonly http: HttpClient = inject(HttpClient);

  public createReview(data: ReviewRequest): Observable<ReviewDto> {
    return this.http.post<ReviewDto>(`${environment.url}/reviews`, data);
  }
}
