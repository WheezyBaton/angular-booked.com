import { Component } from '@angular/core';

@Component({
  selector: 'sb-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly data: string = 'Prawa autorskie są moje, twórcą jestem ja!';
}
