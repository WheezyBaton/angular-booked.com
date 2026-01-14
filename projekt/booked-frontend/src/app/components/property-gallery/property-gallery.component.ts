import { Component, input, computed } from '@angular/core';
import { GalleriaModule } from 'primeng/galleria';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-property-gallery',
  imports: [GalleriaModule],
  templateUrl: './property-gallery.component.html',
  styleUrl: './property-gallery.component.scss',
})
export class PropertyGalleryComponent {
  photoUrls = input<string[]>([]);
  propertyName = input('');

  images = computed(() => {
    const urls = this.photoUrls() || [];
    return urls.map((url) => ({
      itemImageSrc: environment.url + '/uploads/' + url,
      thumbnailImageSrc: environment.url + '/uploads/' + url,
      alt: this.propertyName(),
    }));
  });

  responsiveOptions = [
    { breakpoint: '1024px', numVisible: 5 },
    { breakpoint: '768px', numVisible: 3 },
    { breakpoint: '560px', numVisible: 1 },
  ];
}
