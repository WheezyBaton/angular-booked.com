import { Component, OnInit, OnDestroy } from '@angular/core';
import { interval, take, tap, map, toArray, Subscription } from 'rxjs';

@Component({
  selector: 'app-zadanie1',
  imports: [],
  templateUrl: './zadanie1.component.html',
  styleUrl: './zadanie1.component.scss',
})
export class Zadanie1Component implements OnInit, OnDestroy {
  zadanie1!: Subscription;

    ngOnInit() {
      this.zadanie1 = interval(5000)
        .pipe(
          map(() => Math.floor(Math.random() * 100) + 1),
          tap((value) => console.log(value)),
          take(5),
          toArray(),
          tap((arr) => console.log('Zadanie 1 output: ', arr))
        )
        .subscribe();
    }

    ngOnDestroy() {
      this.zadanie1.unsubscribe()
    }
}
