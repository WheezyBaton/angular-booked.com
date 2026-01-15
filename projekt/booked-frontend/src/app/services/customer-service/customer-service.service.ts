import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReportResponse } from '../../interfaces/dtos/report-response';
import { AdminPropertyResponse } from '../../interfaces/dtos/admin-property-response';
import { BannedUserDto } from '../../interfaces/dtos/banned-user-dto';

@Injectable({
  providedIn: 'root',
})
export class CustomerServiceService {
  private readonly http: HttpClient = inject(HttpClient);

  public getReports(): Observable<ReportResponse[]> {
    return this.http.get<ReportResponse[]>(`${environment.url}/reports`);
  }

  public updateReportStatus(id: number, status: 'RESOLVED' | 'REJECTED'): Observable<void> {
    const params: HttpParams = new HttpParams().set('status', status);

    return this.http.patch<void>(`${environment.url}/reports/${id}/status`, {}, { params });
  }

  public banUser(userId: number, banned: boolean): Observable<void> {
    const params: HttpParams = new HttpParams().set('banned', banned);

    return this.http.patch<void>(`${environment.url}/cs/users/${userId}/ban`, {}, { params });
  }

  public getPendingProperties(): Observable<AdminPropertyResponse[]> {
    return this.http.get<AdminPropertyResponse[]>(`${environment.url}/admin/properties`, {
      params: { status: 'PENDING' },
    });
  }

  public getBannedUsers(): Observable<BannedUserDto[]> {
    return this.http.get<BannedUserDto[]>(`${environment.url}/admin/users/banned`);
  }

  public verifyProperty(id: number, status: 'APPROVED' | 'REJECTED'): Observable<void> {
    const params: HttpParams = new HttpParams().set('status', status);

    return this.http.patch<void>(
      `${environment.url}/admin/properties/${id}/verify`,
      {},
      { params },
    );
  }
}
