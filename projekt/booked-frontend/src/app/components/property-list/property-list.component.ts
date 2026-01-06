import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { PropertyService } from '../../services/property/property.service';
import { PropertyDto } from '../../interfaces/dtos/property-dto';
import { Observable } from 'rxjs';
import { DataViewModule } from 'primeng/dataview';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-property-list',
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule, DataViewModule, TagModule],
    templateUrl: './property-list.component.html',
    styleUrl: './property-list.component.scss',
})
export class PropertyListComponent {
    private propertyService = inject(PropertyService);

    properties$: Observable<PropertyDto[]> = this.propertyService.getAllActive();
}
