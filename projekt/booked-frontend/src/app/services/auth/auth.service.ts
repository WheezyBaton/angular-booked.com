import { inject, Injectable, signal, WritableSignal, Signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, tap, catchError, switchMap, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RegisterRequest } from '../../interfaces/auth/register-request';
import { LoginRequest } from '../../interfaces/auth/login-request';
import { AuthResponse } from '../../interfaces/auth/auth-response';
import { UserService } from '../user/user.service';
import { UserDto } from '../../interfaces/user/user-dto';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly userService = inject(UserService);

  private readonly TOKEN_KEY = 'jwt_token';
  private readonly API_URL = `${environment.url}/auth`;

  private readonly isAuthenticatedSignal: WritableSignal<boolean> = signal<boolean>(
    !!localStorage.getItem(this.TOKEN_KEY),
  );

  private readonly currentUserSignal: WritableSignal<UserDto | null> = signal<UserDto | null>(null);

  public readonly isAuthenticated: Signal<boolean> = this.isAuthenticatedSignal.asReadonly();
  public readonly currentUser: Signal<UserDto | null> = this.currentUserSignal.asReadonly();

  public readonly isBanned: Signal<boolean> = computed(() => !!this.currentUser()?.banned);

  public register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/register`, data)
      .pipe(tap((response: AuthResponse): void => this.saveToken(response)));
  }

  public login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, data).pipe(
      tap((response: AuthResponse): void => this.saveToken(response)),
      switchMap((response: AuthResponse) => this.fetchUser().pipe(map(() => response))),
    );
  }

  public logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.isAuthenticatedSignal.set(false);
    this.currentUserSignal.set(null);
  }

  public fetchUser(): Observable<UserDto> {
    return this.userService.getMe().pipe(
      tap((user) => this.currentUserSignal.set(user)),
      catchError((error: HttpErrorResponse) => {
        this.logout();

        return throwError(() => error);
      }),
    );
  }

  private saveToken(response: AuthResponse): void {
    if (response.token) {
      localStorage.setItem(this.TOKEN_KEY, response.token);
      this.isAuthenticatedSignal.set(true);
    }
  }
}
