import { Component, OnInit, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Breadcrumb } from 'primeng/breadcrumb';
import { PropertyListComponent } from '../../components/property-list/property-list.component';
import { PropertyFilterComponent } from '../../components/property-filter/property-filter.component';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from '../../services/search/search.service';

@Component({
  selector: 'app-property-page',
  imports: [Breadcrumb, PropertyListComponent, PropertyFilterComponent, PaginatorModule],
  templateUrl: './property-page.component.html',
  styleUrl: './property-page.component.scss',
})
export class PropertyPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private searchService = inject(SearchService);

  items: MenuItem[] | undefined;
  home: MenuItem | undefined;

  ngOnInit() {
    this.items = [
      { label: 'Electronics' },
      { label: 'Computer' },
      { label: 'Accessories' },
      { label: 'Keyboard' },
      { label: 'Wireless' },
    ];

    this.home = { icon: 'pi pi-home', routerLink: '/' };

    this.route.queryParams.subscribe((params) => {
      let dates: Date[] | undefined = undefined;
      if (params['start']) {
        const start = new Date(params['start']);
        const end = params['end'] ? new Date(params['end']) : start;
        dates = [start, end];
      }

      let amenities: string[] = [];
      if (params['amenities']) {
        amenities = Array.isArray(params['amenities'])
          ? params['amenities']
          : [params['amenities']];
      }

      this.searchService.updateSearch({
        location: params['location'] || '',
        adults: params['adults'] ? Number(params['adults']) : 2,
        children: params['children'] ? Number(params['children']) : 0,
        rooms: params['rooms'] ? Number(params['rooms']) : 1,
        dates: dates,
        amenities: amenities,
      });
    });
  }

  first = 0;
  rows = 10;

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
  }
}
