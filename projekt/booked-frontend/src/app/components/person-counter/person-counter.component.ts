import { Component, model } from '@angular/core';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-person-counter',
  imports: [FormsModule, InputNumberModule],
  templateUrl: './person-counter.component.html',
  styleUrl: './person-counter.component.scss',
})
export class PersonCounterComponent {
  adults = model(2);
  children = model(0);
  rooms = model(1);
}
