import {
  Component,
  input,
  output,
  signal,
  computed,
  ChangeDetectionStrategy,
  InputSignal,
  OutputEmitterRef,
  WritableSignal,
  Signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { BannedUserDto } from '../../interfaces/dtos/banned-user-dto';
import { SeverityPipe } from '../../shared/ui/severity/severity.pipe';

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
  public readonly users: InputSignal<BannedUserDto[]> = input.required<BannedUserDto[]>();
  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly reload: OutputEmitterRef<void> = output<void>();
  public readonly unbanAction: OutputEmitterRef<BannedUserDto> = output<BannedUserDto>();

  public readonly searchText: WritableSignal<string> = signal<string>('');
  public readonly filterClient: WritableSignal<boolean> = signal<boolean>(false);
  public readonly filterOwner: WritableSignal<boolean> = signal<boolean>(false);

  public readonly filteredUsers: Signal<BannedUserDto[]> = computed(() => {
    const rawUsers: BannedUserDto[] = this.users();
    const text: string = this.searchText().toLowerCase();
    const showClients: boolean = this.filterClient();
    const showOwners: boolean = this.filterOwner();
    const showAllRoles: boolean = !showClients && !showOwners;

    return rawUsers.filter((user: BannedUserDto) => {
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
