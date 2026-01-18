import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto } from '../../interfaces/user/user-dto';
import { environment } from '../../../environments/environment';
import { UpdateUserRequest } from '../../interfaces/user/update-user-request';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly API_URL = `${environment.url}/users/me`;

  public getMe(): Observable<UserDto> {
    return this.http.get<UserDto>(this.API_URL);
  }

  public updateMe(data: UpdateUserRequest): Observable<UserDto> {
    return this.http.patch<UserDto>(this.API_URL, data);
  }
}
