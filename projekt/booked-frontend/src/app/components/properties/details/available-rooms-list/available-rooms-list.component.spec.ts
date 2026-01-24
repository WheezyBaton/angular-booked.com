import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AvailableRoomsListComponent } from './available-rooms-list.component';

describe('AvailableRoomsListComponent', () => {
  let component: AvailableRoomsListComponent;
  let fixture: ComponentFixture<AvailableRoomsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailableRoomsListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AvailableRoomsListComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
