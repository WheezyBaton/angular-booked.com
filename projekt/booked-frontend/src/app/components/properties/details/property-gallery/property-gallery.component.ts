import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';
import { GalleriaModule } from 'primeng/galleria';
import { environment } from '../../../../../environments/environment';
import { GalleryItem } from '../../../../interfaces/property/gallery-item';

@Component({
  selector: 'app-property-gallery',
  imports: [GalleriaModule, NgOptimizedImage],
  templateUrl: './property-gallery.component.html',
  styleUrl: './property-gallery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyGalleryComponent {
  public readonly photoUrls: InputSignal<string[]> = input<string[]>([]);
  public readonly propertyName: InputSignal<string> = input<string>('');

  protected readonly images: Signal<GalleryItem[]> = computed(() => {
    const urls = this.photoUrls();
    const altText = this.propertyName();

    return urls.map((url) => ({
      itemImageSrc: environment.url + `/uploads/` + url,
      thumbnailImageSrc: environment.url + `/uploads/` + url,
      alt: altText,
    }));
  });

  protected readonly responsiveOptions = [
    { breakpoint: '1024px', numVisible: 5 },
    { breakpoint: '768px', numVisible: 3 },
    { breakpoint: '560px', numVisible: 1 },
  ];
}
