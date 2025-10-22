import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Header } from './header';

describe('Header', (): void => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [Header],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
