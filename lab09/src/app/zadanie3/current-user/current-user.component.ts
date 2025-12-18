import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { NavbarComponent } from '../navbar/navbar.component';
import { UserFormComponent } from '../user-form/user-form.component';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { AlertComponent } from '../../zadanie4/alert/alert.component';
import { Subject, timer, map, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-current-user',
  imports: [NavbarComponent, UserFormComponent, AsyncPipe, AlertComponent],
  templateUrl: './current-user.component.html',
  styleUrl: './current-user.component.scss',
})
export class CurrentUserComponent {
  protected currentUserService = inject(CurrentUserService);
  user$ = this.currentUserService.userSubject$;

  private alertTrigger$ = new Subject<void>();

  alertVisible$ = this.alertTrigger$.pipe(
    switchMap(() => timer(5000).pipe(
      map(() => false),
      startWith(true)
    )),
    startWith(false)
  );

  onUserUpdated() {
    this.alertTrigger$.next();
  }
}
