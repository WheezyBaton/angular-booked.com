import { Component, inject } from '@angular/core';
import { AuthService } from '../../../../services/auth/auth.service';

@Component({
  selector: 'app-banned-banner',
  imports: [],
  templateUrl: './banned-banner.component.html',
  styleUrl: './banned-banner.component.scss',
})
export class BannedBannerComponent {
  protected readonly authService = inject(AuthService);
}
