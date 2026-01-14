import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { PageNotFoundComponent } from './pages/page-not-found/page-not-found.component';
import { PropertyPageComponent } from './pages/property-page/property-page.component';
import { PropertyDetailsPageComponent } from './pages/property-details-page/property-details-page.component';
import { RegisterPageComponent } from './pages/register-page/register-page.component';
import { LoginPageComponent } from './pages/login-page/login-page.component';
import { ProfilePageComponent } from './pages/profile-page/profile-page.component';
import { PropertyFormPageComponent } from './pages/property-form-page/property-form-page.component';
import { MyBookingsPageComponent } from './pages/my-bookings-page/my-bookings-page.component';
import { OwnerBookingsPageComponent } from './pages/owner-bookings-page/owner-bookings-page.component';
import { CustomerServicePageComponent } from './pages/customer-service-page/customer-service-page.component';
import { BannedUsersPageComponent } from './pages/banned-users-page/banned-users-page.component';
import { OwnerPropertiesPageComponent } from './pages/owner-properties-page/owner-properties-page.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomeComponent,
    title: 'Booked.com',
  },
  {
    path: 'login',
    component: LoginPageComponent,
    title: 'Booked.com | Log In',
  },
  {
    path: 'register',
    component: RegisterPageComponent,
    title: 'Booked.com | Register',
  },
  {
    path: 'profile',
    component: ProfilePageComponent,
    title: 'Booked.com | Me',
  },
  {
    path: 'properties',
    pathMatch: 'full',
    component: PropertyPageComponent,
    title: 'Booked.com | Property List',
  },
  {
    path: 'properties/:id',
    component: PropertyDetailsPageComponent,
    title: 'Booked.com | Property Details',
  },
  {
    path: 'add-property',
    component: PropertyFormPageComponent,
    title: 'Booked.com | Add Property',
  },
  {
    path: 'edit-property/:id',
    component: PropertyFormPageComponent,
    title: 'Booked.com | Edit Property',
  },
  {
    path: 'my-bookings',
    component: MyBookingsPageComponent,
    title: 'Booked.com | My Bookings',
  },
  {
    path: 'owner/bookings',
    component: OwnerBookingsPageComponent,
    title: 'Booked.com | Reservation Management',
  },
  {
    path: 'owner/properties',
    component: OwnerPropertiesPageComponent,
    title: 'Booked.com | Properties Management',
  },
  {
    path: 'cs/dashboard',
    component: CustomerServicePageComponent,
    title: 'Booked.com | CS Panel',
  },
  {
    path: 'admin/users/banned',
    component: BannedUsersPageComponent,
    title: 'Booked.com | Banned Users',
  },
  {
    path: '**',
    component: PageNotFoundComponent,
    title: 'Booked.com | Page Not Found',
  },
];
