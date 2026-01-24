import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { LoginFormComponent } from '../../components/auth/login-form/login-form.component';

@Component({
  selector: 'app-login-page',
  imports: [CardModule, RouterModule, LoginFormComponent],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent {
  private readonly router: Router = inject(Router);

  public onSuccess(): void {
    void this.router.navigate(['/']);
  }
}
