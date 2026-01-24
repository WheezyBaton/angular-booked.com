import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertyRoomItemComponent } from './property-room-item.component';

describe('PropertyRoomItemComponent', () => {
  let component: PropertyRoomItemComponent;
  let fixture: ComponentFixture<PropertyRoomItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyRoomItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PropertyRoomItemComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
