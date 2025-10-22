import { Component } from '@angular/core';

@Component({
  selector: 'sb-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly title = 'Mój pierwszy projekt w Angularze';
}
