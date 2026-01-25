import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { SortOption } from '../../../../interfaces/shared/sort-option';

@Component({
  selector: 'app-sort-selector',
  imports: [SelectModule, FormsModule],
  templateUrl: './sort-selector.component.html',
  styleUrl: './sort-selector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortSelectorComponent<T> {
  public readonly options = input.required<SortOption<T>[]>();
  public readonly selectedSort = model<SortOption<T> | null>(null);
  public readonly label = input<string>('Sortuj według:');
  public readonly placeholder = input<string>('Wybierz sposób sortowania');
  protected readonly inputId = `sort-select-${Math.random().toString(36).slice(2, 11)}`;
}
