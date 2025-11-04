import { Component, Output, EventEmitter } from '@angular/core';
import { FormComponent } from './form/form.component';
import { AlertComponent } from './alert/alert.component';
import { ProductListComponent } from './product-list/product-list.component';

@Component({
  selector: 'app-root',
  imports: [FormComponent, AlertComponent, ProductListComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  newProductName: string = '';
  productList: { name: string; checked: boolean }[] = [];
  nameSameProduct: string = '';

  addNewProduct(newProductName: string): void {
    this.newProductName = newProductName;
    const productExists = this.productList.some((product) => product.name === newProductName);

    if (!productExists) {
      this.productList.push({ name: newProductName, checked: false });
      this.newProductName = '';
    } else {
      this.nameSameProduct = newProductName;
      this.newProductName = '';
    }
  }

  deleteCheckedProducts(
    _productsWithProductsToDelete?: { name: string; checked: boolean }[]
  ): void {
    this.productList = this.productList.filter((product) => !product.checked);
  }

  closeAlert(): void {
    this.nameSameProduct = '';
  }
}
