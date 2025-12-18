import { Component, OnDestroy, OnInit, Output, EventEmitter} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { User } from '../../interfaces/user.interface';
import { CurrentUserService } from '../../services/current-user/current-user.service';

@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.scss',
})
export class UserFormComponent implements OnInit, OnDestroy {
  @Output() updated = new EventEmitter<void>();

  userForm = new FormGroup({
    firstName: new FormControl<string | null>(''),
    lastName: new FormControl<string | null>(''),
    email: new FormControl<string | null>('')
  });

  user: User | null = null;
  sub!: Subscription;

  constructor(protected currentUserService: CurrentUserService) {}

  ngOnInit(): void {
    this.sub = this.currentUserService.userSubject$.subscribe((res) => {
      this.user = res;
    });
  }

  submit(): void {
    const formValue = this.userForm.value;
    const user: User = {
      firstName: formValue.firstName ?? '',
      lastName: formValue.lastName ?? '',
      email: formValue.email ?? ''
    };
    this.currentUserService.updateUser(user);
    this.userForm.reset();
    this.updated.emit();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe()
  }
}
