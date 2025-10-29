import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-form',
  imports: [FormsModule],
  templateUrl: './form.component.html',
  styleUrl: './form.component.scss',
})
export class FormComponent {
  product: string = '';
  productList: string[] = [];

  @Output() listOfProduct: EventEmitter<string[]> = new EventEmitter<string[]>();
  @Output() isSameProduct: EventEmitter<boolean> = new EventEmitter<boolean>();

  onSubmit(form: NgForm): void {
    if (!this.productList.includes(this.product) && this.product.length != 0) {
      this.isSameProduct.emit(false);
      this.productList.push(this.product);
      this.product = '';
      this.listOfProduct.emit(this.productList);
    } else {
      this.isSameProduct.emit(true);
    }

    this.listOfProduct.emit(this.productList);
  }
}
