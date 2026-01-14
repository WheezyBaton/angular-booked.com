import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerPropertiesPageComponent } from './owner-properties-page.component';

describe('OwnerPropertiesPageComponent', () => {
  let component: OwnerPropertiesPageComponent;
  let fixture: ComponentFixture<OwnerPropertiesPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerPropertiesPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OwnerPropertiesPageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
