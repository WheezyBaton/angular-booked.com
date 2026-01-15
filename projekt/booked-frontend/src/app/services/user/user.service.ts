import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto } from '../../interfaces/dtos/user-dto';
import { environment } from '../../../environments/environment';
import { UpdateUserRequest } from '../../interfaces/dtos/update-user-request';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http: HttpClient = inject(HttpClient);

  public getMe(): Observable<UserDto> {
    return this.http.get<UserDto>(`${environment.url}/users/me`);
  }

  public updateMe(data: UpdateUserRequest): Observable<UserDto> {
    return this.http.patch<UserDto>(`${environment.url}/users/me`, data);
  }
}
