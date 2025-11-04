import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-list',
  imports: [FormsModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'],
})
export class ProductListComponent {
  @Input({ required: true }) productList: { name: string; checked: boolean }[] = [];
  @Output() productsToDelete: EventEmitter<{ name: string; checked: boolean }[]> = new EventEmitter<
    { name: string; checked: boolean }[]
  >();

  removeProduct(index: number): void {
    if (index < 0 || index >= this.productList.length) return;
    const product = this.productList[index];
    this.productList[index] = { ...product, checked: true };
    this.removeCheckedProduct();
  }

  removeCheckedProduct(): void {
    this.productsToDelete.emit(this.productList);
  }
}
