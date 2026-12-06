import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  RepositoryContentEntry,
  RepositoryCreateRequest,
  RepositoryCreateResponse,
  RepositoryDetails,
  RepositoryBranches,
  RepositorySearchResponse,
  RepositorySummary,
} from './repositories.interface';

@Service()
export class RepositoriesService {
  private readonly repositoryPageSize = 50;
  private readonly http = inject(HttpClient);

  repositorieSearch(query: string) {
    return this.http.get<RepositorySearchResponse>(
      `/api/repositories/search?q=${encodeURIComponent(query)}`,
    );
  }

  repositorieListPublic(page: number) {
    return this.http.get<RepositorySearchResponse>('/api/repositories/search', {
      params: {
        is_private: false,
        page,
        limit: this.repositoryPageSize,
        sort: 'updated',
        order: 'desc',
      },
    });
  }

  repositorieListUser(page: number) {
    return this.http.get<RepositorySummary[]>('/api/repos', {
      params: { page, limit: this.repositoryPageSize },
    });
  }

  repositorieListByUser(username: string, page: number, limit = this.repositoryPageSize) {
    return this.http.get<RepositorySummary[]>(
      `/api/users/${encodeURIComponent(username)}/repos`,
      { params: { page, limit } },
    );
  }

  repositorieCreate(repository: RepositoryCreateRequest) {
    return this.http.post<RepositoryCreateResponse>('/api/repos', repository);
  }

  repositorieGet(owner: string, repository: string) {
    return this.http.get<RepositoryDetails>(
      `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
    );
  }

  repositorieContents(owner: string, repository: string, path: string, ref: string) {
    const repositoryPath = `${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
    const filePath = path
      ? `/${path.split('/').map((segment) => encodeURIComponent(segment)).join('/')}`
      : '';

    return this.http.get<RepositoryContentEntry[] | RepositoryContentEntry>(
      `/api/repos/${repositoryPath}/contents${filePath}`,
      { params: { ref } },
    );
  }

  repositoriesBranches(owner: string, repository: string) {
    return this.http.get<RepositoryBranches[]>(
      `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/branches`,
    );
  }

  repositorieRawFile(owner: string, repository: string, path: string, ref: string) {
    const repositoryPath = `${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
    const filePath = path.split('/').map((segment) => encodeURIComponent(segment)).join('/');

    return this.http.get(`/api/repos/${repositoryPath}/raw/${filePath}`, {
      params: { ref },
      responseType: 'text',
    });
  }
}
