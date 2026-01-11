import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerBookingsPageComponent } from './owner-bookings-page.component';

describe('OwnerBookingsPageComponent', () => {
  let component: OwnerBookingsPageComponent;
  let fixture: ComponentFixture<OwnerBookingsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerBookingsPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OwnerBookingsPageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
