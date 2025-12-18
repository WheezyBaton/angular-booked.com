import { Component, signal } from '@angular/core';
import { Zadanie1Component } from './zadanie1/zadanie1.component';
import { Zadanie2Component } from './zadanie2/zadanie2.component';
import { CurrentUserComponent } from './zadanie3/current-user/current-user.component';

@Component({
  selector: 'app-root',
  imports: [Zadanie1Component, Zadanie2Component, CurrentUserComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('lab09');
}
