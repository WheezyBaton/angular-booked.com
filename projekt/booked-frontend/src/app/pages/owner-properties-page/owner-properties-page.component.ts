import {
  Component,
  inject,
  ChangeDetectionStrategy,
  resource,
  ResourceRef,
  Signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';
import { UserService } from '../../services/user/user.service';
import { PropertyService } from '../../services/property/property.service';
import { AuthService } from '../../services/auth/auth.service';
import { OwnerPropertyCardComponent } from '../../components/owner/dashboard/owner-property-card/owner-property-card.component';
import { PropertyDto } from '../../interfaces/property/property-dto';

@Component({
  selector: 'app-owner-properties-page',
  imports: [ButtonModule, OwnerPropertyCardComponent, TooltipModule],
  templateUrl: './owner-properties-page.component.html',
  styleUrl: './owner-properties-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerPropertiesPageComponent {
  private readonly userService = inject(UserService);
  private readonly propertyService = inject(PropertyService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);

  protected readonly isBanned: Signal<boolean> = this.authService.isBanned;

  public readonly propertiesResource: ResourceRef<PropertyDto[] | undefined> = resource({
    loader: async () => {
      const user = await firstValueFrom(this.userService.getMe());

      return await firstValueFrom(this.propertyService.getOwnerProperties(user.id));
    },
  });

  public onAddProperty(): void {
    if (this.isBanned()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Brak uprawnień',
        detail: 'Twoje konto jest zablokowane. Nie możesz tworzyć nowych obiektów.',
        life: 5000,
      });

      return;
    }

    void this.router.navigate(['/add-property']);
  }

  public onEditProperty(id: number): void {
    if (this.isBanned()) {
      this.showBannedMessage();

      return;
    }
    void this.router.navigate(['/edit-property', id]);
  }

  public onManageRooms(id: number): void {
    if (this.isBanned()) {
      this.showBannedMessage();

      return;
    }
    void this.router.navigate(['/property-rooms', id]);
  }

  private showBannedMessage(): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Akcja zablokowana',
      detail: 'Twoje konto jest zawieszone. Ta operacja jest niedostępna.',
      life: 3000,
    });
  }
}
