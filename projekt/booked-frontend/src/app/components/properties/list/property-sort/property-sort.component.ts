import { Component, output, model, ChangeDetectionStrategy } from '@angular/core';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { SortOption } from '../../../../interfaces/shared/sort-option';

@Component({
  selector: 'app-property-sort',
  imports: [SelectModule, FormsModule],
  templateUrl: './property-sort.component.html',
  styleUrl: './property-sort.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertySortComponent {
  public readonly sortChange = output<SortOption>();
  public readonly selectedSort = model<SortOption | null>(null);

  public readonly options: SortOption[] = [
    { label: 'Cena: od najniższej', value: 'minPrice_asc', field: 'minPrice', order: 1 },
    { label: 'Cena: od najwyższej', value: 'maxPrice_desc', field: 'maxPrice', order: -1 },
    {
      label: 'Średnia ocen: malejąco',
      value: 'averageRating_desc',
      field: 'averageRating',
      order: -1,
    },
    {
      label: 'Średnia ocen: rosnąco',
      value: 'averageRating_asc',
      field: 'averageRating',
      order: 1,
    },
    { label: 'Liczba zdjęć: malejąco', value: 'photoCount_desc', field: 'photoCount', order: -1 },
    { label: 'Liczba zdjęć: rosnąco', value: 'photoCount_asc', field: 'photoCount', order: 1 },
    {
      label: 'Liczba opinii: malejąco',
      value: 'reviewCount_desc',
      field: 'reviewCount',
      order: -1,
    },
    { label: 'Liczba opinii: rosnąco', value: 'reviewCount_asc', field: 'reviewCount', order: 1 },
  ];

  public onSortChange(option: SortOption): void {
    this.sortChange.emit(option);
  }
}
