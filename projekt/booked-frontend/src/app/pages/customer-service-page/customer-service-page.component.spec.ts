import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerServicePageComponent } from './customer-service-page.component';

describe('CustomerServicePageComponent', () => {
  let component: CustomerServicePageComponent;
  let fixture: ComponentFixture<CustomerServicePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerServicePageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerServicePageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
