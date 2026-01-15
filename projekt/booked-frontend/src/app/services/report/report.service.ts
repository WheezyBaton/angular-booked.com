import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReportRequest } from '../../interfaces/dtos/report-request';
import { ReportResponse } from '../../interfaces/dtos/report-response';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private readonly http: HttpClient = inject(HttpClient);

  public createReport(data: ReportRequest): Observable<ReportResponse> {
    return this.http.post<ReportResponse>(`${environment.url}/reports`, data);
  }
}
