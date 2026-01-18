import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseReview } from '../../interfaces/review/base-review';
import { ReviewDto } from '../../interfaces/review/review-dto';

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly API_URL = `${environment.url}/reviews`;

  public createReview(data: BaseReview): Observable<ReviewDto> {
    return this.http.post<ReviewDto>(this.API_URL, data);
  }
}
