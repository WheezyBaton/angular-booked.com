import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RegisterRequest } from '../../interfaces/dtos/register-request';
import { LoginRequest } from '../../interfaces/dtos/login-request';
import { AuthResponse } from '../../interfaces/dtos/auth-response';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  isAuthenticated = signal<boolean>(!!localStorage.getItem('jwt_token'));

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(environment.url + `/auth/register`, data)
      .pipe(tap((response) => this.saveToken(response)));
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(environment.url + `/auth/login`, data)
      .pipe(tap((response) => this.saveToken(response)));
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('jwt_token');
  }

  logout(): void {
    localStorage.removeItem('jwt_token');
    this.isAuthenticated.set(false);
  }

  private saveToken(response: AuthResponse) {
    if (response.token) {
      localStorage.setItem('jwt_token', response.token);
      this.isAuthenticated.set(true);
    }
  }
}
