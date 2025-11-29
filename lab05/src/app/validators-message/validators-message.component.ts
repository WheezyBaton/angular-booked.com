import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-validators-message',
  imports: [],
  templateUrl: './validators-message.component.html',
  styleUrl: './validators-message.component.scss',
})
export class ValidatorsMessageComponent {
  @Input({ required: true }) control!: AbstractControl;
}
