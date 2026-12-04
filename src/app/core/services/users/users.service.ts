import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { UserSearchResponse } from './users.interface';

@Service()
export class UsersService {
  private readonly http = inject(HttpClient);

  userSearch(query: string) {
    return this.http.get<UserSearchResponse>(
      `/api/users/search?q=${encodeURIComponent(query)}`,
    );
  }
}
