import { Component, OnDestroy, OnInit } from '@angular/core';
import { PeopleService } from '../services/people/people.service';
import { zip, Subscription, map } from 'rxjs';
import { Adult } from '../interfaces/adult.interface';
import { Child } from '../interfaces/child.interface';

@Component({
  selector: 'app-zadanie2',
  imports: [],
  templateUrl: './zadanie2.component.html',
  styleUrl: './zadanie2.component.scss',
})
export class Zadanie2Component implements OnInit, OnDestroy {
  value: (Adult | Child)[] = [];
  sub!: Subscription;

  constructor(private peopleService: PeopleService) {}

  ngOnInit(): void {
   this.sub = zip([this.peopleService.getUser(), this.peopleService.getChild()]).pipe(
    map(([adults, children]) => {
      return [...adults, ...children];
    })
  ).subscribe((res) => {
    this.value = res
    }
   )
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
