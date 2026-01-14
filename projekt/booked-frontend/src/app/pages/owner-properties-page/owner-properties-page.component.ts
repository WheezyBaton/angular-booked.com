import { Component, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs/operators';
import { UserService } from '../../services/user/user.service';
import { PropertyService } from '../../services/property/property.service';
import { ButtonModule } from 'primeng/button';
import { OwnerPropertyCardComponent } from '../../components/owner-property-card/owner-property-card.component';

@Component({
  selector: 'app-owner-properties-page',
  imports: [ButtonModule, RouterLink, OwnerPropertyCardComponent],
  templateUrl: './owner-properties-page.component.html',
  styleUrl: './owner-properties-page.component.scss',
})
export class OwnerPropertiesPageComponent {
  private userService = inject(UserService);
  private propertyService = inject(PropertyService);
  private router = inject(Router);

  properties = toSignal(
    this.userService
      .getMe()
      .pipe(switchMap((user) => this.propertyService.getOwnerProperties(user.id))),
    { initialValue: [] },
  );

  onEditProperty(id: number) {
    this.router.navigate(['/edit-property', id]);
  }

  onManageRooms(id: number) {
    this.router.navigate(['/property-rooms', id]);
  }
}
