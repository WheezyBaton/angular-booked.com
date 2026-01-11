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
  private http = inject(HttpClient);

  getReports(): Observable<ReportResponse[]> {
    return this.http.get<ReportResponse[]>(environment.url + `/reports`);
  }

  updateReportStatus(id: number, status: 'RESOLVED' | 'REJECTED'): Observable<void> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<void>(environment.url + `/reports/` + id + `/status`, {}, { params });
  }

  banUser(userId: number, banned: boolean): Observable<void> {
    const params = new HttpParams().set('banned', banned);
    return this.http.patch<void>(environment.url + `/cs/users/` + userId + `/ban`, {}, { params });
  }

  getPendingProperties(): Observable<AdminPropertyResponse[]> {
    return this.http.get<AdminPropertyResponse[]>(environment.url + `/admin/properties`, {
      params: { status: 'PENDING' },
    });
  }

  verifyProperty(id: number, status: 'APPROVED' | 'REJECTED'): Observable<void> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<void>(
      environment.url + `/admin/properties/` + id + `/verify`,
      {},
      { params },
    );
  }

  getBannedUsers(): Observable<BannedUserDto[]> {
    return this.http.get<BannedUserDto[]>(environment.url + `/admin/users/banned`);
  }
}
