import {
  Component,
  inject,
  computed,
  ChangeDetectionStrategy,
  Signal,
  signal,
  WritableSignal
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SearchBarComponent } from '../../components/properties/search/search-bar/search-bar.component';
import { AuthService } from '../../services/auth/auth.service';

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

  public isMobileMenuOpen: WritableSignal<boolean> = signal(false);

  public readonly isAdmin: Signal<boolean> = computed(
    () => this.authService.currentUser()?.role === 'ADMIN',
  );

  public readonly isOwner: Signal<boolean> = computed(
    () => this.authService.currentUser()?.role === 'OWNER',
  );

  public readonly isCsorAdmin: Signal<boolean> = computed(() => {
    const role = this.authService.currentUser()?.role;

    return role === 'CUSTOMER_SERVICE' || role === 'ADMIN';
  });

  public readonly userEmail: Signal<string> = computed(
    () => this.authService.currentUser()?.email ?? '',
  );

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((val) => !val);
  }

  public closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  public logout(): void {
    this.authService.logout();
    void this.router.navigate(['/']);
  }
}
