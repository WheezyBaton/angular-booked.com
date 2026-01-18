import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReportResponse } from '../../interfaces/report/report-response';
import { AdminPropertyResponse } from '../../interfaces/property/admin-property-response';
import { UserDto } from '../../interfaces/user/user-dto';
import { DecisionEvent } from '../../interfaces/shared/decision-event';

@Injectable({
  providedIn: 'root',
})
export class CustomerServiceService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly API_URL = environment.url;

  public getReports(): Observable<ReportResponse[]> {
    return this.http.get<ReportResponse[]>(`${this.API_URL}/reports`);
  }

  public updateReportStatus(event: DecisionEvent): Observable<void> {
    const params: HttpParams = new HttpParams().set('status', event.decisionStatus);

    return this.http.patch<void>(`${this.API_URL}/reports/${event.id}/status`, {}, { params });
  }

  public getBannedUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(`${this.API_URL}/admin/users/banned`);
  }

  public banUser(userId: number, banned: boolean): Observable<void> {
    const params: HttpParams = new HttpParams().set('banned', String(banned));

    return this.http.patch<void>(`${this.API_URL}/cs/users/${userId}/ban`, {}, { params });
  }

  public getPendingProperties(): Observable<AdminPropertyResponse[]> {
    return this.http.get<AdminPropertyResponse[]>(`${this.API_URL}/admin/properties`, {
      params: { status: 'PENDING' },
    });
  }

  public verifyProperty(event: DecisionEvent): Observable<void> {
    const params: HttpParams = new HttpParams().set('status', event.decisionStatus);

    return this.http.patch<void>(
      `${this.API_URL}/admin/properties/${event.id}/verify`,
      {},
      { params },
    );
  }
}
