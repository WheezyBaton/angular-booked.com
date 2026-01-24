import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertyVerificationTableComponent } from './property-verification-table.component';

describe('PropertyVerificationTableComponent', () => {
  let component: PropertyVerificationTableComponent;
  let fixture: ComponentFixture<PropertyVerificationTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyVerificationTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertyVerificationTableComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
