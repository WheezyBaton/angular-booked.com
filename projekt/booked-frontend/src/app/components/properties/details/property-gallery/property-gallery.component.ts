import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { ImageModule } from 'primeng/image';
import { environment } from '../../../../../environments/environment';
import { GalleryItem } from '../../../../interfaces/property/gallery-item';

@Component({
  selector: 'app-property-gallery',
  imports: [NgOptimizedImage, ImageModule],
  templateUrl: './property-gallery.component.html',
  styleUrl: './property-gallery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PropertyGalleryComponent {
  public readonly photoUrls = input.required<string[]>();
  public readonly propertyName = input<string>('');

  protected readonly activeIndex: WritableSignal<number> = signal(0);

  protected readonly images: Signal<GalleryItem[]> = computed(() => {
    const urls = this.photoUrls();
    const alt = this.propertyName();

    if (urls.length === 0) return [];

    return urls.map((url) => ({
      itemImageSrc: `${environment.url}/uploads/${url}`,
      thumbnailImageSrc: `${environment.url}/uploads/${url}`,
      alt: alt,
    }));
  });

  protected readonly currentImage: Signal<GalleryItem | undefined> = computed(() => {
    const images = this.images();
    const index = this.activeIndex();

    return images[index];
  });

  protected nextImage(): void {
    const len = this.images().length;
    if (len === 0) return;
    this.activeIndex.update((i) => (i + 1) % len);
  }

  protected prevImage(): void {
    const len = this.images().length;
    if (len === 0) return;
    this.activeIndex.update((i) => (i - 1 + len) % len);
  }

  protected selectImage(index: number): void {
    this.activeIndex.set(index);
  }
}
