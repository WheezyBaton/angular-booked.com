import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { RegisterFormComponent } from '../../components/auth/register-form/register-form.component';

@Component({
  selector: 'app-register-page',
  imports: [CardModule, RouterModule, RegisterFormComponent],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPageComponent {
  private readonly router: Router = inject(Router);

  public onSuccess(): void {
    void this.router.navigate(['/']);
  }
}
