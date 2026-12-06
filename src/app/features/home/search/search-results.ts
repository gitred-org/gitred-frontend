import { Component } from '@angular/core';
import { RepoSearch } from '../../repositories/pages/repo-search/repo-search';
import { UserSearch } from '../../users/pages/user-search/user-search';

/** Contêiner que exibe simultaneamente resultados de repositórios e usuários. */
@Component({
  // Importa os dois componentes de busca para compô-los no mesmo template.
  imports: [RepoSearch, UserSearch],
  selector: 'app-search-results',
  templateUrl: './search-results.html',
})
export class SearchResults {}
