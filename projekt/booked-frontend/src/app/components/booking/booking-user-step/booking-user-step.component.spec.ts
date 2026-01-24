import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingUserStepComponent } from './booking-user-step.component';

describe('BookingUserStepComponent', () => {
  let component: BookingUserStepComponent;
  let fixture: ComponentFixture<BookingUserStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingUserStepComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingUserStepComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
