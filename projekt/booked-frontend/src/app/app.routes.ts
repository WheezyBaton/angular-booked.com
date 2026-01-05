import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { PageNotFoundComponent } from './pages/page-not-found/page-not-found.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomeComponent,
    title: 'Booked.com'
  },
  {
    path: '**',
    component: PageNotFoundComponent,
    title: 'Booked.com | Page Not Found'
  }
];
