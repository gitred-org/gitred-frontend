
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./core/auth/login/login').then((module) => module.Login),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/pages/dashboard/dashboard').then((module) => module.Dashboard),
  },
  {
    path: 'test-api',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./testing/test-api/test-api').then((module) => module.TestApi),
  },
  {
    path: 'search',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    path: 'repo-list',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/repositories/pages/repo-list/repo-list').then(
        (module) => module.RepoList,
      ),
  },
  {
    path: 'repositories/create',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/repositories/pages/repo-create/repo-create').then(
        (module) => module.RepoCreate,
      ),
  },
  {
    path: 'repositories/search',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    path: 'users/search',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    path: 'users/:username',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/users/pages/user-profile/user-profile').then(
        (module) => module.UserProfile,
      ),
  },
  {
    path: 'repositories/:owner/:repo',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/repositories/pages/repo-view/repo-view').then(
        (module) => module.RepoView,
      ),
  },
  { path: '**', redirectTo: '' },
];
