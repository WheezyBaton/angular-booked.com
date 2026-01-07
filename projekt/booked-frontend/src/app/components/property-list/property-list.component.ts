import { Component, inject, computed, resource } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';
import { PropertyService } from '../../services/property/property.service';
import { SearchService } from '../../services/search/search.service';

@Component({
  selector: 'app-property-list',
  imports: [CommonModule, RouterModule, ButtonModule, DataViewModule, TagModule],
  templateUrl: './property-list.component.html',
  styleUrl: './property-list.component.scss',
})
export class PropertyListComponent {
  private propertyService = inject(PropertyService);
  private searchService = inject(SearchService);

  propertiesResource = resource({
    loader: () => firstValueFrom(this.propertyService.getAllActive()),
  });

  filteredProperties = computed(() => {
    const properties = this.propertiesResource.value() ?? [];
    const filters = this.searchService.searchState();

    if (properties.length === 0) return [];

    return properties.filter((property) => {
      if (filters.location && property.city.toLowerCase() !== filters.location.toLowerCase()) {
        return false;
      }
      if (filters.amenities && filters.amenities.length > 0) {
        const hasAllAmenities = filters.amenities.every((filter) =>
          property.amenities?.includes(filter),
        );
        if (!hasAllAmenities) return false;
      }

      const totalGuests = filters.adults + filters.children;

      if (!property.rooms || property.rooms.length === 0) {
        return false;
      }

      const hasCapacity = property.rooms.some((room) => room.capacity >= totalGuests);

      if (!hasCapacity) return false;

      return true;
    });
  });
}
