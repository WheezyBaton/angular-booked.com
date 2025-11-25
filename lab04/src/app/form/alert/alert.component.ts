import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-alert',
  imports: [],
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss',
})
export class AlertComponent {
  @Input({ required: true }) nameSameProduct: string = '';
  @Output() closeAlertEvent = new EventEmitter<void>();

  closeAlert(): void {
    this.closeAlertEvent.emit();
  }
}
