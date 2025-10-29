import { Component } from '@angular/core';

@Component({
  selector: 'app-alert',
  imports: [],
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss',
})
export class AlertComponent {
  isSameProduct: boolean = false;
  getSameProduct(ifSameProduct: boolean): void {
    this.isSameProduct === ifSameProduct;
  }
}
