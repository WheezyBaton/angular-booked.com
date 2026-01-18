import {
  ChangeDetectionStrategy,
  Component,
  ModelSignal,
  ResourceRef,
  effect,
  inject,
  model,
  resource,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CheckboxModule } from 'primeng/checkbox';
import { firstValueFrom } from 'rxjs';
import { PropertyService } from '../../services/property/property.service';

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
    this.initializeFromUrl();

    effect(() => {
      const amenities: string[] = this.selectedCategories();

      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { amenities },
        queryParamsHandling: 'merge',
      });
    });
  }

  private initializeFromUrl(): void {
    const params = this.route.snapshot.queryParamMap.getAll('amenities');
    if (params.length > 0) {
      this.selectedCategories.set(params);
    }
  }
}
