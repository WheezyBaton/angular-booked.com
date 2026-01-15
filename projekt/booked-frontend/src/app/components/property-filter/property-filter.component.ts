import {
  Component,
  inject,
  model,
  effect,
  resource,
  ChangeDetectionStrategy,
  ModelSignal,
  ResourceRef,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { PropertyService } from '../../services/property/property.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-property-filter',
  imports: [FormsModule, CheckboxModule],
  templateUrl: './property-filter.component.html',
  styleUrl: './property-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyFilterComponent {
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly router: Router = inject(Router);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);

  public readonly selectedCategories: ModelSignal<string[]> = model<string[]>([]);

  public readonly categories: ResourceRef<string[] | undefined> = resource({
    loader: async (): Promise<string[]> =>
      await firstValueFrom(this.propertyService.getAllAmenities()),
  });

  public constructor() {
    effect((): void => {
      const amenities: string[] = this.selectedCategories();

      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { amenities },
        queryParamsHandling: 'merge',
      });
    });
  }
}
