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
  {
    path: 'search',
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    path: 'repo-list',
    loadComponent: () =>
      import('./features/repositories/pages/repo-list/repo-list').then(
        (module) => module.RepoList,
      ),
  },
  {
    path: 'repositories/create',
    loadComponent: () =>
      import('./features/repositories/pages/repo-create/repo-create').then(
        (module) => module.RepoCreate,
      ),
  },
  {
    path: 'repositories/search',
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    path: 'users/search',
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    path: 'repositories/:owner/:repo',
    loadComponent: () =>
      import('./features/repositories/pages/repo-view/repo-view').then(
        (module) => module.RepoView,
      ),
  },
  { path: '**', redirectTo: '' },
];
