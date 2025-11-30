import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-clock',
  imports: [DatePipe],
  templateUrl: './clock.component.html',
  styleUrl: './clock.component.scss',
})
export class ClockComponent implements OnInit, OnDestroy {
  @Input({ required: true }) public format!: '12' | '24';
  protected currentDate: Date = new Date();

  private intervalId: any = null;
  protected isRunning: boolean = false;

  ngOnInit() {
    this.start();
    console.log('Utworzono Zegar');
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.intervalId = setInterval(() => {
      this.currentDate = new Date();
    }, 1000);
  }

  stop(): void {
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  ngOnDestroy(): void {
    this.stop();
    console.log('Usunięto Zegar');
  }
}
