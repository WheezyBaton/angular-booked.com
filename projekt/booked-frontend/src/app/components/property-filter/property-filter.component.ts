import { Component, inject, model, effect } from '@angular/core';
import { resource } from '@angular/core';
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
})
export class PropertyFilterComponent {
  private propertyService = inject(PropertyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  selectedCategories = model<string[]>([]);

  categories = resource({
    loader: () => firstValueFrom(this.propertyService.getAllAmenities()),
  });

  constructor() {
    effect(() => {
      const amenities = this.selectedCategories();

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { amenities },
        queryParamsHandling: 'merge',
      });
    });
  }
}
