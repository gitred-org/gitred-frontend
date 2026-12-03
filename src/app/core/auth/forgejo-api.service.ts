import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

export interface ForgejoUser {
  id: number;
  login: string;
  username?: string;
}

@Service()
export class ForgejoApiService {
  private readonly http = inject(HttpClient);

  getCurrentUser(): Observable<ForgejoUser> {
    return this.http.get<ForgejoUser>('/api/user');
  }
}
