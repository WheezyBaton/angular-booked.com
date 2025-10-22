import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainContent } from './main-content';

describe('MainContent', (): void => {
  let component: MainContent;
  let fixture: ComponentFixture<MainContent>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [MainContent],
    }).compileComponents();

    fixture = TestBed.createComponent(MainContent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
