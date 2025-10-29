import { Component } from '@angular/core';
import { FormComponent } from './form/form.component';
import { AlertComponent } from './alert/alert.component';

@Component({
  selector: 'app-root',
  imports: [FormComponent, AlertComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  listaProduktow: string[] = [];
  getList(list: string[]): void {
    this.listaProduktow = list;
  }
  removeProduct(index: number): string[] {
    if (index < 0 || index >= this.listaProduktow.length) return this.listaProduktow;
    this.listaProduktow.splice(index, 1);
    return this.listaProduktow;
  }
}
