import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BannedBannerComponent } from './banned-banner.component';

describe('BannedBannerComponent', () => {
  let component: BannedBannerComponent;
  let fixture: ComponentFixture<BannedBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BannedBannerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BannedBannerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
