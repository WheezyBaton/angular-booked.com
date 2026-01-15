import { Component, inject, resource, ChangeDetectionStrategy, ResourceRef } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../../services/user/user.service';
import { CardModule } from 'primeng/card';
import { UserProfileDetailsComponent } from '../../components/user-profile-details/user-profile-details.component';
import { UserDto } from '../../interfaces/dtos/user-dto';

@Component({
  selector: 'app-profile-page',
  imports: [CardModule, UserProfileDetailsComponent],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePageComponent {
  private readonly userService: UserService = inject(UserService);

  public readonly userResource: ResourceRef<UserDto | undefined> = resource({
    loader: async (): Promise<UserDto> => await firstValueFrom(this.userService.getMe()),
  });

  public handleUserUpdate(): void {
    this.userResource.reload();
  }
}
