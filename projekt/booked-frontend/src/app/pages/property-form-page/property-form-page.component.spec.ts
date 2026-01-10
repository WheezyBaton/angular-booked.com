import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertyFormPageComponent } from './property-form-page.component';

describe('PropertyFormPageComponent', () => {
  let component: PropertyFormPageComponent;
  let fixture: ComponentFixture<PropertyFormPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyFormPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertyFormPageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
