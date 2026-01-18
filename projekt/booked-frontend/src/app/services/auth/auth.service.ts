import { inject, Injectable, signal, WritableSignal, Signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RegisterRequest } from '../../interfaces/auth/register-request';
import { LoginRequest } from '../../interfaces/auth/login-request';
import { AuthResponse } from '../../interfaces/auth/auth-response';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http: HttpClient = inject(HttpClient);

  private readonly TOKEN_KEY = 'jwt_token';
  private readonly API_URL = `${environment.url}/auth`;

  private readonly isAuthenticatedSignal: WritableSignal<boolean> = signal<boolean>(
    !!localStorage.getItem(this.TOKEN_KEY)
  );

  public readonly isAuthenticated: Signal<boolean> = this.isAuthenticatedSignal.asReadonly();

  public register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/register`, data)
      .pipe(tap((response: AuthResponse): void => this.saveToken(response)));
  }

  public login(data: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/login`, data)
      .pipe(tap((response: AuthResponse): void => this.saveToken(response)));
  }

  public logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.isAuthenticatedSignal.set(false);
  }

  private saveToken(response: AuthResponse): void {
    if (response.token) {
      localStorage.setItem(this.TOKEN_KEY, response.token);
      this.isAuthenticatedSignal.set(true);
    }
  }
}
