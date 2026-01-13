import { Component, input, output } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-property-room-item',
  imports: [ReactiveFormsModule, InputTextModule, InputNumberModule, ButtonModule, TooltipModule],
  templateUrl: './property-room-item.component.html',
  styleUrl: './property-room-item.component.scss',
})
export class PropertyRoomItemComponent {
  form = input.required<FormGroup>();
  index = input.required<number>();
  remove = output<void>();
}
