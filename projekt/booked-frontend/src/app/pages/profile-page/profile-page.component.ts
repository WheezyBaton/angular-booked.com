import { Component, inject, resource } from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../../services/user/user.service';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    TagModule
  ],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss'
})
export class ProfilePageComponent {
  private userService = inject(UserService);

  userResource = resource({
    loader: () => firstValueFrom(this.userService.getMe())
  });

  getRoleSeverity(role: string): "success" | "info" | "warn" | "danger" | "secondary" | "contrast" | undefined {
    switch (role) {
      case 'ADMIN': return 'danger';
      case 'OWNER': return 'warn';
      case 'CLIENT': return 'success';
      default: return 'info';
    }
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN': return 'Administrator';
      case 'OWNER': return 'Właściciel';
      case 'CLIENT': return 'Klient';
      default: return role;
    }
  }
}
