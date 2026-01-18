import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseReport } from '../../interfaces/report/base-report';
import { ReportResponse } from '../../interfaces/report/report-response';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly API_URL = `${environment.url}/reports`;

  public createReport(data: BaseReport): Observable<ReportResponse> {
    return this.http.post<ReportResponse>(this.API_URL, data);
  }
}
