import { Component, signal, ViewChild, OnDestroy } from '@angular/core';
import { ClockComponent } from './clock/clock.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [ClockComponent, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnDestroy {
  protected readonly title = signal('lab06');
  protected formatNumber: '12' | '24' = '24';
  protected isActive: boolean = false;

  protected lastDate: Date | null = null;
  protected lastFormat: '12' | '24' = '24';

  @ViewChild(ClockComponent) clockComponent?: ClockComponent;

  private captureClockState(): void {
    if (this.clockComponent) {
      this.lastDate = this.clockComponent['currentDate'];
      this.lastFormat = this.formatNumber;
    }
  }

  changeHourFormat(): void {
    if (this.formatNumber === '24') {
      this.formatNumber = '12';
    } else if (this.formatNumber === '12') {
      this.formatNumber = '24';
    }
  }

  acitivateClock(): void {
    this.isActive = true;
  }

  deacitivateClock(): void {
    this.captureClockState();
    this.isActive = false;
  }

  ngOnDestroy(): void {
  }
}
