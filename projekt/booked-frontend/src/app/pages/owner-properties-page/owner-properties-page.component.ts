import { Component, inject, ChangeDetectionStrategy, Signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { UserService } from '../../services/user/user.service';
import { PropertyService } from '../../services/property/property.service';
import { ButtonModule } from 'primeng/button';
import { OwnerPropertyCardComponent } from '../../components/owner-property-card/owner-property-card.component';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { UserDto } from '../../interfaces/dtos/user-dto';

@Component({
  selector: 'app-owner-properties-page',
  imports: [ButtonModule, RouterLink, OwnerPropertyCardComponent],
  templateUrl: './owner-properties-page.component.html',
  styleUrl: './owner-properties-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OwnerPropertiesPageComponent {
  private readonly userService: UserService = inject(UserService);
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly router: Router = inject(Router);

  public readonly properties: Signal<PropertyDto[]> = toSignal(
    this.userService
      .getMe()
      .pipe(
        switchMap(
          (user: UserDto): Observable<PropertyDto[]> =>
            this.propertyService.getOwnerProperties(user.id),
        ),
      ),
    { initialValue: [] },
  );

  public onEditProperty(id: number): void {
    void this.router.navigate(['/edit-property', id]);
  }

  public onManageRooms(id: number): void {
    void this.router.navigate(['/property-rooms', id]);
  }
}
