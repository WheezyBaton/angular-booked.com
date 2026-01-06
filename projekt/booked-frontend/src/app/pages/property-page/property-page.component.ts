import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Breadcrumb } from 'primeng/breadcrumb';
import { PropertyListComponent } from '../../components/property-list/property-list.component';
import { PropertyFilterComponent } from '../../components/property-filter/property-filter.component';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';

@Component({
  selector: 'app-property-page',
  imports: [Breadcrumb, PropertyListComponent, PropertyFilterComponent, PaginatorModule],
  templateUrl: './property-page.component.html',
  styleUrl: './property-page.component.scss',
})
export class PropertyPageComponent implements OnInit {
    items: MenuItem[] | undefined;

    home: MenuItem | undefined;

        ngOnInit() {
            this.items = [
                { label: 'Electronics' },
                { label: 'Computer' },
                { label: 'Accessories' },
                { label: 'Keyboard' },
                { label: 'Wireless' }
            ];

            this.home = { icon: 'pi pi-home', routerLink: '/' };
        }

    first = 0;

    rows = 10;

    onPageChange(event: PaginatorState) {
        this.first = event.first ?? 0;
        this.rows = event.rows ?? 10;
    }
}
