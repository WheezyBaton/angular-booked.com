import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertySortComponent } from './property-sort.component';

describe('PropertySortComponent', () => {
  let component: PropertySortComponent;
  let fixture: ComponentFixture<PropertySortComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertySortComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertySortComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
