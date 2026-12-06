
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';

/**
 * Tabela central de navegação.
 * loadComponent importa páginas sob demanda, separando o código por rota.
 */
export const routes: Routes = [
  {
    // A rota inicial é destinada a visitantes; guestGuard redireciona sessões ativas.
    path: '',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./core/auth/login/login').then((module) => module.Login),
  },
  {
    // Páginas internas exigem uma sessão confirmada pelo authGuard.
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/pages/dashboard/dashboard').then((module) => module.Dashboard),
  },
  {
    // Ferramenta interna para consultar diretamente a API do Forgejo.
    path: 'test-api',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./testing/test-api/test-api').then((module) => module.TestApi),
  },
  {
    // Resultados gerais reúnem busca de repositórios e de usuários.
    path: 'search',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    // Lista repositórios da conta atual e projetos públicos.
    path: 'repo-list',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/repositories/pages/repo-list/repo-list').then(
        (module) => module.RepoList,
      ),
  },
  {
    // Formulário para criar um repositório.
    path: 'repositories/create',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/repositories/pages/repo-create/repo-create').then(
        (module) => module.RepoCreate,
      ),
  },
  {
    // Alias que também abre a página conjunta de resultados.
    path: 'repositories/search',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    // Alias de busca de usuários; a página também mostra repositórios.
    path: 'users/search',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/search/search-results').then(
        (module) => module.SearchResults,
      ),
  },
  {
    // O segmento username identifica o perfil a ser consultado.
    path: 'users/:username',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/users/pages/user-profile/user-profile').then(
        (module) => module.UserProfile,
      ),
  },
  {
    // Os dois segmentos identificam proprietário e repositório.
    path: 'repositories/:owner/:repo',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/repositories/pages/repo-view/repo-view').then(
        (module) => module.RepoView,
      ),
  },
  // Qualquer caminho não reconhecido retorna à rota inicial.
  { path: '**', redirectTo: '' },
];
