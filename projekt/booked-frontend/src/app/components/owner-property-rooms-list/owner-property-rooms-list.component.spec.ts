import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerPropertyRoomsListComponent } from './owner-property-rooms-list.component';

describe('OwnerPropertyRoomsListComponent', () => {
  let component: OwnerPropertyRoomsListComponent;
  let fixture: ComponentFixture<OwnerPropertyRoomsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerPropertyRoomsListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OwnerPropertyRoomsListComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
