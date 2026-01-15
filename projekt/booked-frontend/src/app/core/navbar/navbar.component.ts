import { Component, inject, computed, ChangeDetectionStrategy, Signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { AuthService } from '../../services/auth/auth.service';

interface JwtPayload {
  sub?: string;
  [key: string]: unknown;
}

@Component({
  selector: 'app-navbar',
  imports: [SearchBarComponent, ButtonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  public readonly authService: AuthService = inject(AuthService);
  private readonly router: Router = inject(Router);

  public readonly userEmail: Signal<string> = computed((): string => {
    if (!this.authService.isAuthenticated()) {
      return '';
    }

    const token: string | null = localStorage.getItem('jwt_token');
    if (!token) {
      return '';
    }

    return this.decodeEmailFromToken(token);
  });

  public logout(): void {
    this.authService.logout();
    void this.router.navigate(['/']);
  }

  private decodeEmailFromToken(token: string): string {
    try {
      const payloadPart: string = token.split('.')[1];
      const payload: JwtPayload = JSON.parse(atob(payloadPart)) as JwtPayload;

      return payload.sub ?? 'Twój Profil';
    } catch (e: unknown) {
      console.error('Błąd dekodowania tokena', e);

      return 'Twój Profil';
    }
  }
}
