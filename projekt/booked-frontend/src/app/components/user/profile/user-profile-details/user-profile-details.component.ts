import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  WritableSignal,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { UserDto } from '../../../../interfaces/user/user-dto';
import { UserLabelPipe } from '../../../../shared/ui/pipes/user-label.pipe';
import { SeverityPipe } from '../../../../shared/ui/severity/severity.pipe';
import { PersonalDataEditComponent } from '../personal-data-edit/personal-data-edit.component';

@Component({
  selector: 'app-user-profile-details',
  imports: [
    CardModule,
    TagModule,
    ButtonModule,
    PersonalDataEditComponent,
    SeverityPipe,
    UserLabelPipe,
  ],
  templateUrl: './user-profile-details.component.html',
  styleUrl: './user-profile-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserProfileDetailsComponent {
  public readonly user: InputSignal<UserDto> = input.required<UserDto>();
  public readonly userUpdated: OutputEmitterRef<void> = output<void>();

  public readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);

  public readonly cardHeader: Signal<string> = computed(() =>
    this.isEditing() ? 'Edycja Profilu' : `Witaj, ${this.user().firstName}!`,
  );

  public readonly fullName: Signal<string> = computed(
    () => `${this.user().firstName} ${this.user().lastName}`,
  );

  public readonly initials: Signal<string> = computed(() => {
    const { firstName, lastName } = this.user();

    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  });

  public handleUpdateSuccess(): void {
    this.isEditing.set(false);
    this.userUpdated.emit();
  }
}
