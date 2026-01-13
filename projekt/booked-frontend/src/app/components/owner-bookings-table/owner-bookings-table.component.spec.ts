import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerBookingsTableComponent } from './owner-bookings-table.component';

describe('OwnerBookingsTableComponent', () => {
  let component: OwnerBookingsTableComponent;
  let fixture: ComponentFixture<OwnerBookingsTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerBookingsTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OwnerBookingsTableComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
