import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
    title: 'Booked.com',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login-page/login-page.component').then((m) => m.LoginPageComponent),
    title: 'Booked.com | Log In',
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register-page/register-page.component').then((m) => m.RegisterPageComponent),
    title: 'Booked.com | Register',
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile-page/profile-page.component').then((m) => m.ProfilePageComponent),
    title: 'Booked.com | Me',
    canActivate: [authGuard],
  },
  {
    path: 'my-bookings',
    loadComponent: () =>
      import('./pages/my-bookings-page/my-bookings-page.component').then(
        (m) => m.MyBookingsPageComponent,
      ),
    title: 'Booked.com | My Bookings',
    canActivate: [authGuard],
  },
  {
    path: 'properties',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/property-page/property-page.component').then((m) => m.PropertyPageComponent),
    title: 'Booked.com | Property List',
  },
  {
    path: 'properties/:id',
    loadComponent: () =>
      import('./pages/property-details-page/property-details-page.component').then(
        (m) => m.PropertyDetailsPageComponent,
      ),
    title: 'Booked.com | Property Details',
  },
  {
    path: 'add-property',
    loadComponent: () =>
      import('./pages/property-form-page/property-form-page.component').then(
        (m) => m.PropertyFormPageComponent,
      ),
    title: 'Booked.com | Add Property',
    canActivate: [roleGuard],
    data: { roles: ['OWNER'] },
  },
  {
    path: 'edit-property/:id',
    loadComponent: () =>
      import('./pages/property-form-page/property-form-page.component').then(
        (m) => m.PropertyFormPageComponent,
      ),
    title: 'Booked.com | Edit Property',
    canActivate: [roleGuard],
    data: { roles: ['OWNER', 'ADMIN'] },
  },
  {
    path: 'owner/bookings',
    loadComponent: () =>
      import('./pages/owner-bookings-page/owner-bookings-page.component').then(
        (m) => m.OwnerBookingsPageComponent,
      ),
    title: 'Booked.com | Reservation Management',
    canActivate: [roleGuard],
    data: { roles: ['OWNER'] },
  },
  {
    path: 'owner/properties',
    loadComponent: () =>
      import('./pages/owner-properties-page/owner-properties-page.component').then(
        (m) => m.OwnerPropertiesPageComponent,
      ),
    title: 'Booked.com | Properties Management',
    canActivate: [roleGuard],
    data: { roles: ['OWNER'] },
  },
  {
    path: 'cs/dashboard',
    loadComponent: () =>
      import('./pages/customer-service-page/customer-service-page.component').then(
        (m) => m.CustomerServicePageComponent,
      ),
    title: 'Booked.com | CS Panel',
    canActivate: [roleGuard],
    data: { roles: ['CUSTOMER_SERVICE', 'ADMIN'] },
  },
  {
    path: 'admin/users/banned',
    loadComponent: () =>
      import('./pages/banned-users-page/banned-users-page.component').then(
        (m) => m.BannedUsersPageComponent,
      ),
    title: 'Booked.com | Banned Users',
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] },
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/page-not-found/page-not-found.component').then(
        (m) => m.PageNotFoundComponent,
      ),
    title: 'Booked.com | Page Not Found',
  },
];
