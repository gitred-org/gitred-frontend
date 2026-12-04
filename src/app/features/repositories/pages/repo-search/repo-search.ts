import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { RepositorySearchResponse } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';

@Component({
  imports: [DatePipe, HlmAvatarImports, HlmCardImports, HlmEmptyImports, HlmSkeletonImports],
  selector: 'app-repo-search',
  styleUrl: './repo-search.css',
  templateUrl: './repo-search.html',
})
export class RepoSearch {
  private readonly route = inject(ActivatedRoute);
  private readonly repositoriesService = inject(RepositoriesService);

  protected readonly query = signal('');
  protected readonly repositories = signal<RepositorySearchResponse['data']>([]);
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
          this.repositories.set([]);
          this.errorMessage.set(null);
          this.loading.set(Boolean(query));
        }),
        switchMap((query) =>
          query
            ? this.repositoriesService.repositorieSearch(query).pipe(
                catchError(() => {
                  this.errorMessage.set(
                    'Não foi possível buscar os repositórios. Tente novamente.',
                  );
                  return of(null);
                }),
              )
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        if (response) this.repositories.set(response.data);
        this.loading.set(false);
      });
  }
}
