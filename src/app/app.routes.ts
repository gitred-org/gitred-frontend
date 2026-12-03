import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/auth/login/login').then((module) => module.Login),
  },
  {
    path: 'test-api',
    loadComponent: () => import('./testing/test-api/test-api').then((module) => module.TestApi),
  },
  { path: '**', redirectTo: '' },
];
