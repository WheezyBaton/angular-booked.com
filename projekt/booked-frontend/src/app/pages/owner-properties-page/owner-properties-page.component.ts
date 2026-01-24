import { Component, inject, ChangeDetectionStrategy, resource, ResourceRef } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { UserService } from '../../services/user/user.service';
import { PropertyService } from '../../services/property/property.service';
import { OwnerPropertyCardComponent } from '../../components/owner/dashboard/owner-property-card/owner-property-card.component';
import { PropertyDto } from '../../interfaces/property/property-dto';

@Component({
  selector: 'app-owner-properties-page',
  imports: [ButtonModule, RouterLink, OwnerPropertyCardComponent],
  templateUrl: './owner-properties-page.component.html',
  styleUrl: './owner-properties-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerPropertiesPageComponent {
  private readonly userService = inject(UserService);
  private readonly propertyService = inject(PropertyService);
  private readonly router = inject(Router);

  public readonly propertiesResource: ResourceRef<PropertyDto[] | undefined> = resource({
    loader: async () => {
      const user = await firstValueFrom(this.userService.getMe());

      return await firstValueFrom(this.propertyService.getOwnerProperties(user.id));
    },
  });

  public onEditProperty(id: number): void {
    void this.router.navigate(['/edit-property', id]);
  }

  public onManageRooms(id: number): void {
    void this.router.navigate(['/property-rooms', id]);
  }
}
