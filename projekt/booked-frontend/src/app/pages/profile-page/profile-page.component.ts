import { Component, inject, resource } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../../services/user/user.service';
import { CardModule } from 'primeng/card';
import { UserProfileDetailsComponent } from '../../components/user-profile-details/user-profile-details.component';

@Component({
  selector: 'app-profile-page',
  imports: [CardModule, UserProfileDetailsComponent],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
})
export class ProfilePageComponent {
  private userService = inject(UserService);

  userResource = resource({
    loader: () => firstValueFrom(this.userService.getMe()),
  });

  handleUserUpdate() {
    this.userResource.reload();
  }
}
