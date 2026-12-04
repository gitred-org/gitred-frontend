import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { RepositorySearchResponse } from './repositories.interface';

@Service()
export class RepositoriesService {
  private readonly http = inject(HttpClient);

  repositorieSearch(query: string) {
    return this.http.get<RepositorySearchResponse>(
      `/api/repositories/search?q=${encodeURIComponent(query)}`,
    );
  }
}
