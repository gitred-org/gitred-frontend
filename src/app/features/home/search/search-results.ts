import { Component } from '@angular/core';
import { RepoSearch } from '../../repositories/pages/repo-search/repo-search';
import { UserSearch } from '../../users/pages/user-search/user-search';

@Component({
  imports: [RepoSearch, UserSearch],
  selector: 'app-search-results',
  templateUrl: './search-results.html',
})
export class SearchResults {}
