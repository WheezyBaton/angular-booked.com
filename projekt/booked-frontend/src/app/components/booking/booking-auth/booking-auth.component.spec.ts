import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingAuthComponent } from './booking-auth.component';

describe('BookingAuthComponent', () => {
  let component: BookingAuthComponent;
  let fixture: ComponentFixture<BookingAuthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingAuthComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingAuthComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
