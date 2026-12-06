import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { UserSearchResponse } from '../../../../core/services/users/users.interface';
import { UsersService } from '../../../../core/services/users/users.service';

@Component({
  imports: [RouterLink, HlmAvatarImports, HlmCardImports, HlmEmptyImports, HlmSkeletonImports],
  selector: 'app-user-search',
  styleUrl: './user-search.css',
  templateUrl: './user-search.html',
})
export class UserSearch {
  private readonly route = inject(ActivatedRoute);
  private readonly usersService = inject(UsersService);

  protected readonly query = signal('');
  protected readonly users = signal<UserSearchResponse['data']>([]);
  protected readonly loading = signal(false);
  protected readonly hasSearched = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.route.queryParamMap
      .pipe(
        map((params) => params.get('q')?.trim() ?? ''),
        distinctUntilChanged(),
        tap((query) => {
          this.query.set(query);
          this.hasSearched.set(Boolean(query));
          this.users.set([]);
          this.errorMessage.set(null);
          this.loading.set(Boolean(query));
        }),
        switchMap((query) =>
          query
            ? this.usersService.userSearch(query).pipe(
                catchError(() => {
                  this.errorMessage.set('Não foi possível buscar os usuários. Tente novamente.');
                  return of(null);
                }),
              )
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        if (response) this.users.set(response.data);
        this.loading.set(false);
      });
  }
}
