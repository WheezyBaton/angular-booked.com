import { inject, Injectable, signal, WritableSignal } from '@angular/core';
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
  private readonly http: HttpClient = inject(HttpClient);

  public readonly isAuthenticated: WritableSignal<boolean> = signal<boolean>(
    !!localStorage.getItem('jwt_token'),
  );

  public register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(environment.url + `/auth/register`, data)
      .pipe(tap((response: AuthResponse): void => this.saveToken(response)));
  }

  public login(data: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(environment.url + `/auth/login`, data)
      .pipe(tap((response: AuthResponse): void => this.saveToken(response)));
  }

  public isLoggedIn(): boolean {
    return !!localStorage.getItem('jwt_token');
  }

  public logout(): void {
    localStorage.removeItem('jwt_token');
    this.isAuthenticated.set(false);
  }

  private saveToken(response: AuthResponse): void {
    if (response.token) {
      localStorage.setItem('jwt_token', response.token);
      this.isAuthenticated.set(true);
    }
  }
}
