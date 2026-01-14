import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerPropertyCardComponent } from './owner-property-card.component';

describe('OwnerPropertyCardComponent', () => {
  let component: OwnerPropertyCardComponent;
  let fixture: ComponentFixture<OwnerPropertyCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerPropertyCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OwnerPropertyCardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
