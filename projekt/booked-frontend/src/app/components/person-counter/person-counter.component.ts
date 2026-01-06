import { Component, EventEmitter, Input, Output } from '@angular/core';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-person-counter',
  imports: [FormsModule, InputNumberModule],
  templateUrl: './person-counter.component.html',
  styleUrl: './person-counter.component.scss',
})
export class PersonCounterComponent {
  @Input() adults = 2;
  @Output() adultsChange = new EventEmitter<number>();

  @Input() children = 0;
  @Output() childrenChange = new EventEmitter<number>();

  @Input() rooms = 1;
  @Output() roomsChange = new EventEmitter<number>();
}
