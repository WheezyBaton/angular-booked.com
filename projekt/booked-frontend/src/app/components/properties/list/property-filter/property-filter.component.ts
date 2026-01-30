import {
  ChangeDetectionStrategy,
  Component,
  ModelSignal,
  ResourceRef,
  Signal,
  WritableSignal,
  effect,
  inject,
  model,
  resource,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { CheckboxModule } from 'primeng/checkbox';
import { SliderModule, SliderSlideEndEvent } from 'primeng/slider';
import { firstValueFrom } from 'rxjs';
import { PropertyService } from '../../../../services/property/property.service';
import { SearchService } from '../../../../services/search/search.service';

@Component({
  selector: 'app-property-filter',
  imports: [FormsModule, CheckboxModule, SliderModule],
  templateUrl: './property-filter.component.html',
  styleUrl: './property-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyFilterComponent {
  private readonly propertyService: PropertyService = inject(PropertyService);
  private readonly searchService: SearchService = inject(SearchService);
  private readonly router: Router = inject(Router);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);

  private readonly queryParams: Signal<Params | undefined> = toSignal(this.route.queryParams);

  public readonly minPriceLimit: number = 0;
  public readonly maxPriceLimit: number = 2000;

  public readonly selectedCategories: ModelSignal<string[]> = model<string[]>([]);
  public readonly priceRangeQuery: WritableSignal<number[]> = signal<number[]>([
    this.minPriceLimit,
    this.maxPriceLimit,
  ]);

  public priceRangeValues: number[] = [this.minPriceLimit, this.maxPriceLimit];

  public readonly categories: ResourceRef<string[] | undefined> = resource({
    loader: async (): Promise<string[]> =>
      await firstValueFrom(this.propertyService.getAllAmenities()),
  });

  public constructor() {
    this.syncStateWithUrl();
    this.setupUrlUpdater();
  }

  public onSliderChange(event: SliderSlideEndEvent): void {
    if (Array.isArray(event.values)) {
      this.priceRangeQuery.set([...event.values]);
    }
  }

  private setupUrlUpdater(): void {
    effect((): void => {
      const amenities: string[] = this.selectedCategories();
      const [minPrice, maxPrice] = this.priceRangeQuery();

      this.searchService.updateSearch({
        amenities,
        minPrice: minPrice > this.minPriceLimit ? minPrice : undefined,
        maxPrice: maxPrice < this.maxPriceLimit ? maxPrice : undefined,
      });

      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {
          amenities: amenities.length > 0 ? amenities : null,
          minPrice: minPrice > this.minPriceLimit ? minPrice : null,
          maxPrice: maxPrice < this.maxPriceLimit ? maxPrice : null,
        },
        queryParamsHandling: 'merge',
      });
    });
  }

  private syncStateWithUrl(): void {
    effect(
      (): void => {
        const params: Params | undefined = this.queryParams();
        if (!params) return;

        untracked((): void => {
          const urlAmenities = this.parseAmenities(params['amenities']);
          const min = this.parsePrice(params['minPrice'], this.minPriceLimit);
          const max = this.parsePrice(params['maxPrice'], this.maxPriceLimit);

          if (JSON.stringify(urlAmenities) !== JSON.stringify(this.selectedCategories())) {
            this.selectedCategories.set(urlAmenities);
          }

          if (min !== this.priceRangeValues[0] || max !== this.priceRangeValues[1]) {
            this.priceRangeValues = [min, max];
            this.priceRangeQuery.set([min, max]);
          }
        });
      },
      { allowSignalWrites: true },
    );
  }

  private parseAmenities(param: unknown): string[] {
    if (typeof param === 'string') {
      return [param];
    }

    if (!Array.isArray(param)) {
      return [];
    }

    const result: string[] = [];
    for (const item of param) {
      if (typeof item === 'string') {
        result.push(item);
      }
    }

    return result;
  }

  private parsePrice(param: unknown, defaultValue: number): number {
    return typeof param === 'string' ? Number(param) : defaultValue;
  }
}
