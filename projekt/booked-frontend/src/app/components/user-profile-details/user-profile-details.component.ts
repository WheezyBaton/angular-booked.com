import {
  Component,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
} from '@angular/core';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { UserDto } from '../../interfaces/dtos/user-dto';
import { PersonalDataEditComponent } from '../personal-data-edit/personal-data-edit.component';
import { SeverityPipe } from '../../shared/ui/severity/severity.pipe';
import { UserLabelPipe } from '../../shared/ui/pipes/user-label.pipe';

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

  public handleUpdateSuccess(): void {
    this.isEditing.set(false);
    this.userUpdated.emit();
  }
}
