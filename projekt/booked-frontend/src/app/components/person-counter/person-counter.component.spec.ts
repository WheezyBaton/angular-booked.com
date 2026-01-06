import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonCounterComponent } from './person-counter.component';

describe('PersonCounterComponent', () => {
  let component: PersonCounterComponent;
  let fixture: ComponentFixture<PersonCounterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PersonCounterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersonCounterComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
