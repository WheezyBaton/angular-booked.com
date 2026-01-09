import { Component, inject, computed } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [SearchBarComponent, ButtonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  userEmail = computed(() => {
    if (this.authService.isAuthenticated()) {
      const token = localStorage.getItem('jwt_token');
      if (token) {
        try {
          const payloadPart = token.split('.')[1];
          const payload = JSON.parse(atob(payloadPart));
          return payload.sub || 'Twój Profil';
        } catch (e) {
          console.error('Błąd dekodowania tokena', e);
          return 'Twój Profil';
        }
      }
    }
    return '';
  });

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
