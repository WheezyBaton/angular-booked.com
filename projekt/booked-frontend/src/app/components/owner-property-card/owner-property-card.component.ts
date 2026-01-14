import { Component, input, output } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { environment } from '../../../environments/environment';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { OwnerPropertyRoomsListComponent } from '../owner-property-rooms-list/owner-property-rooms-list.component';

@Component({
  selector: 'app-owner-property-card',
  imports: [CardModule, TagModule, ButtonModule, SlicePipe, OwnerPropertyRoomsListComponent],
  templateUrl: './owner-property-card.component.html',
  styleUrl: './owner-property-card.component.scss',
})
export class OwnerPropertyCardComponent {
  property = input.required<PropertyDto>();

  edit = output<number>();
  manageRooms = output<number>();

  environment = environment;

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    switch (status) {
      case 'APPROVED':
        return 'success';
      case 'PENDING':
        return 'warn';
      case 'REJECTED':
        return 'danger';
      default:
        return 'info';
    }
  }
}
