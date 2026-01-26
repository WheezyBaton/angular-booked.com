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
import { SortSelectorComponent } from '../../../shared/ui/sort-selector/sort-selector.component';
import { SortOption } from '../../../../interfaces/shared/sort-option';
import { sortData } from '../../../../shared/utils/sort.utils';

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
    SortSelectorComponent,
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
  protected readonly selectedSort: WritableSignal<SortOption<UserDto> | null> =
    signal<SortOption<UserDto> | null>(null);

  protected readonly sortOptions: SortOption<UserDto>[] = [
    { label: 'Nazwisko (A-Z)', value: 'lastName_asc', field: 'lastName', order: 1 },
    { label: 'Nazwisko (Z-A)', value: 'lastName_desc', field: 'lastName', order: -1 },
    { label: 'Email (A-Z)', value: 'email_asc', field: 'email', order: 1 },
    { label: 'Email (Z-A)', value: 'email_desc', field: 'email', order: -1 },
  ];

  protected readonly filteredUsers: Signal<UserDto[]> = computed(() => {
    const rawUsers: UserDto[] = this.users();
    const text: string = this.searchText().toLowerCase();
    const showClients: boolean = this.filterClient();
    const showOwners: boolean = this.filterOwner();
    const showAllRoles: boolean = !showClients && !showOwners;
    const sortOption: SortOption<UserDto> | null = this.selectedSort();

    const filtered = rawUsers.filter((user: UserDto) => {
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

    return sortData(filtered, sortOption);
  });
}
