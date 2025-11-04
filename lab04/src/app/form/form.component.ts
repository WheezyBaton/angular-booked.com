import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-form',
  imports: [FormsModule],
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss'],
})
export class FormComponent {
  productName: string = '';
  @Output() newProductName: EventEmitter<string> = new EventEmitter<string>();

  onSubmit(form: NgForm): void {
    if (this.productName.trim().length === 0) {
      return;
    } else {
      this.newProductName.emit(this.productName);
      this.productName = '';
    }
  }
}
