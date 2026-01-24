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
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { CheckboxModule } from 'primeng/checkbox';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { UserDto } from '../../../../interfaces/user/user-dto';
import { SeverityPipe } from '../../../../shared/ui/severity/severity.pipe';

@Component({
  selector: 'app-banned-users-list',
  imports: [
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CheckboxModule,
    TagModule,
    CardModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
    SeverityPipe,
  ],
  templateUrl: './banned-users-list.component.html',
  styleUrl: './banned-users-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannedUsersListComponent {
  public readonly users: InputSignal<UserDto[]> = input.required<UserDto[]>();
  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly reload: OutputEmitterRef<void> = output<void>();
  public readonly unbanAction: OutputEmitterRef<UserDto> = output<UserDto>();
  protected readonly searchText: WritableSignal<string> = signal<string>('');
  protected readonly filterClient: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly filterOwner: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly filteredUsers: Signal<UserDto[]> = computed(() => {
    const rawUsers: UserDto[] = this.users();
    const text: string = this.searchText().toLowerCase();
    const showClients: boolean = this.filterClient();
    const showOwners: boolean = this.filterOwner();
    const showAllRoles: boolean = !showClients && !showOwners;

    return rawUsers.filter((user: UserDto) => {
      const matchesText: boolean =
        user.firstName.toLowerCase().includes(text) ||
        user.lastName.toLowerCase().includes(text) ||
        user.email.toLowerCase().includes(text);

      const matchesRole: boolean =
        showAllRoles ||
        (showClients && user.role === 'CLIENT') ||
        (showOwners && user.role === 'OWNER');

      return matchesText && matchesRole;
    });
  });
}
