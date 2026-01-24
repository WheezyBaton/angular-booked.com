import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerPropertyReviewsComponent } from './owner-property-reviews.component';

describe('OwnerPropertyReviewsComponent', () => {
  let component: OwnerPropertyReviewsComponent;
  let fixture: ComponentFixture<OwnerPropertyReviewsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerPropertyReviewsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OwnerPropertyReviewsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
