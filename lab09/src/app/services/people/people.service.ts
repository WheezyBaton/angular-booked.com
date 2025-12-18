import { Injectable } from '@angular/core';
import { Adult } from './../../interfaces/adult.interface';
import { Child } from './../../interfaces/child.interface';
import { of, delay, Observable } from 'rxjs';
import { v4 as uuid } from 'uuid';

@Injectable({
  providedIn: 'root',
})
export class PeopleService {
  private randomDelay = () => Math.floor(Math.random() * 1000) + 1000;

    getUser(): Observable<Adult[]> {
      const adults: Adult[] = [
        {id: uuid(), imie: "Anna", nazwisko: "Nowak", zawod: "prawnik"},
        {id: uuid(), imie: "Jan", nazwisko: "Kowalski", zawod: "lekarz"},
        {id: uuid(), imie: "Ewa", nazwisko: "Wiśniewska", zawod: "inżynier"},
        {id: uuid(), imie: "Piotr", nazwisko: "Wójcik", zawod: "nauczyciel"},
        {id: uuid(), imie: "Katarzyna", nazwisko: "Kowalczyk", zawod: "architekt"}
      ]
      return of(adults).pipe(delay(this.randomDelay()))
    }

    getChild(): Observable<Child[]> {
      const children: Child[] = [
        {id: uuid(), imie: "Anna", nazwisko: "Nowak"},
        {id: uuid(), imie: "Jan", nazwisko: "Kowalski"},
        {id: uuid(), imie: "Ewa", nazwisko: "Wiśniewska"},
        {id: uuid(), imie: "Piotr", nazwisko: "Wójcik"},
        {id: uuid(), imie: "Katarzyna", nazwisko: "Kowalczyk"}
      ]
      return of(children).pipe(delay(this.randomDelay()))
    }
}
