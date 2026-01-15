import {
  Component,
  input,
  computed,
  ChangeDetectionStrategy,
  InputSignal,
  Signal,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { GalleriaModule } from 'primeng/galleria';
import { environment } from '../../../environments/environment';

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

  public readonly images: Signal<
    { itemImageSrc: string; thumbnailImageSrc: string; alt: string }[]
  > = computed((): { itemImageSrc: string; thumbnailImageSrc: string; alt: string }[] => {
    const urls: string[] = this.photoUrls();

    return urls.map(
      (url: string): { itemImageSrc: string; thumbnailImageSrc: string; alt: string } => ({
        itemImageSrc: `${environment.url}/uploads/${url}`,
        thumbnailImageSrc: `${environment.url}/uploads/${url}`,
        alt: this.propertyName(),
      }),
    );
  });

  public readonly responsiveOptions: { breakpoint: string; numVisible: number }[] = [
    { breakpoint: '1024px', numVisible: 5 },
    { breakpoint: '768px', numVisible: 3 },
    { breakpoint: '560px', numVisible: 1 },
  ];
}
