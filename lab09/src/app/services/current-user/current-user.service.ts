import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../../interfaces/user.interface';

@Injectable({
  providedIn: 'root',
})
export class CurrentUserService {
  public userSubject$ = new BehaviorSubject<User>({
    firstName: 'Jan',
    lastName: 'Kowalski',
    email: 'jan.kowalski@example.com'
  });

  updateUser(user: User): void {
    this.userSubject$.next(user);
  }

  getUserObservable(): Observable<User> {
    return this.userSubject$.asObservable();
  }
}
