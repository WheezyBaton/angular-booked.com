import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BannedUsersPageComponent } from './banned-users-page.component';

describe('BannedUsersPageComponent', () => {
  let component: BannedUsersPageComponent;
  let fixture: ComponentFixture<BannedUsersPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BannedUsersPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BannedUsersPageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
