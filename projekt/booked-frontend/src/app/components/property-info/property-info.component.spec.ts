import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertyInfoComponent } from './property-info.component';

describe('PropertyInfoComponent', () => {
  let component: PropertyInfoComponent;
  let fixture: ComponentFixture<PropertyInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertyInfoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
