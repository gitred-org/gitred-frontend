import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { finalize, forkJoin, of } from 'rxjs';
import { RepositorySummary } from '../../../../core/services/repositories/repositories.interface';
import { RepositoriesService } from '../../../../core/services/repositories/repositories.service';

@Component({
  imports: [
    DatePipe,
    RouterLink,
    HlmAlertImports,
    HlmAvatarImports,
    HlmButtonImports,
    HlmCardImports,
    HlmEmptyImports,
    HlmSkeletonImports,
  ],
  selector: 'app-repo-list',
  styleUrl: './repo-list.css',
  templateUrl: './repo-list.html',
})
export class RepoList {
  private readonly destroyRef = inject(DestroyRef);
  private readonly repositoriesService = inject(RepositoriesService);
  private readonly pageSize = 50;

  protected readonly publicRepositories = signal<RepositorySummary[]>([]);
  protected readonly privateRepositories = signal<RepositorySummary[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadingMore = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly loadMoreError = signal('');
  protected readonly hasMorePublic = signal(false);
  protected readonly hasMorePrivate = signal(false);
  protected readonly publicPage = signal(1);
  protected readonly privatePage = signal(1);
  protected readonly hasMore = computed(() => this.hasMorePublic() || this.hasMorePrivate());
  protected readonly repositories = computed(() => {
    const repositories = new Map<string, RepositorySummary>();

    for (const repository of this.publicRepositories()) {
      repositories.set(repository.full_name.toLowerCase(), repository);
    }
    for (const repository of this.privateRepositories()) {
      repositories.set(repository.full_name.toLowerCase(), repository);
    }

    return [...repositories.values()].sort((left, right) =>
      left.full_name.localeCompare(right.full_name),
    );
  });

  constructor() {
    this.loadInitialRepositories();
  }

  protected loadMore(): void {
    if (this.loadingMore() || !this.hasMore()) return;

    this.loadingMore.set(true);
    this.loadMoreError.set('');

    const nextPublicPage = this.publicPage() + 1;
    const nextPrivatePage = this.privatePage() + 1;
    const publicRequest = this.hasMorePublic()
      ? this.repositoriesService.repositorieListPublic(nextPublicPage)
      : of({ data: [] });
    const privateRequest = this.hasMorePrivate()
      ? this.repositoriesService.repositorieListUser(nextPrivatePage)
      : of([]);

    forkJoin({ publicResult: publicRequest, privateResult: privateRequest })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingMore.set(false)),
      )
      .subscribe({
        next: ({ publicResult, privateResult }) => {
          if (this.hasMorePublic()) {
            this.publicPage.set(nextPublicPage);
            this.publicRepositories.update((repositories) =>
              this.mergeRepositories(repositories, publicResult.data.filter((repo) => !repo.private)),
            );
            this.hasMorePublic.set(publicResult.data.length === this.pageSize);
          }

          if (this.hasMorePrivate()) {
            this.privatePage.set(nextPrivatePage);
            this.privateRepositories.update((repositories) =>
              this.mergeRepositories(repositories, privateResult.filter((repo) => repo.private)),
            );
            this.hasMorePrivate.set(privateResult.length === this.pageSize);
          }
        },
        error: (error: unknown) => {
          this.loadMoreError.set(this.getErrorMessage(error));
        },
      });
  }

  private loadInitialRepositories(): void {
    forkJoin({
      publicResult: this.repositoriesService.repositorieListPublic(1),
      privateResult: this.repositoriesService.repositorieListUser(1),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({ publicResult, privateResult }) => {
          this.publicRepositories.set(publicResult.data.filter((repo) => !repo.private));
          this.privateRepositories.set(privateResult.filter((repo) => repo.private));
          this.hasMorePublic.set(publicResult.data.length === this.pageSize);
          this.hasMorePrivate.set(privateResult.length === this.pageSize);
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.getErrorMessage(error));
        },
      });
  }

  private mergeRepositories(
    current: RepositorySummary[],
    additions: RepositorySummary[],
  ): RepositorySummary[] {
    const repositories = new Map(
      current.map((repository) => [repository.full_name.toLowerCase(), repository]),
    );
    for (const repository of additions) {
      repositories.set(repository.full_name.toLowerCase(), repository);
    }
    return [...repositories.values()];
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const responseBody: unknown = error.error;
      if (typeof responseBody === 'object' && responseBody !== null) {
        if ('message' in responseBody && typeof responseBody.message === 'string') {
          return responseBody.message;
        }
        if ('detail' in responseBody && typeof responseBody.detail === 'string') {
          return responseBody.detail;
        }
      }
    }

    return 'Não foi possível carregar os repositórios. Verifique sua conexão e tente novamente.';
  }
}
