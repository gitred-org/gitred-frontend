import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { finalize, forkJoin } from 'rxjs';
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

  protected readonly userRepositories = signal<RepositorySummary[]>([]);
  protected readonly publicRepositories = signal<RepositorySummary[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadingMoreUser = signal(false);
  protected readonly loadingMorePublic = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly userLoadMoreError = signal('');
  protected readonly publicLoadMoreError = signal('');
  protected readonly hasMorePublic = signal(false);
  protected readonly hasMoreUser = signal(false);
  protected readonly publicPage = signal(1);
  protected readonly userPage = signal(1);

  constructor() {
    this.loadInitialRepositories();
  }

  protected loadMoreUser(): void {
    if (this.loadingMoreUser() || !this.hasMoreUser()) return;

    const nextPage = this.userPage() + 1;
    this.loadingMoreUser.set(true);
    this.userLoadMoreError.set('');

    this.repositoriesService
      .repositorieListUser(nextPage)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingMoreUser.set(false)),
      )
      .subscribe({
        next: (repositories) => {
          this.userPage.set(nextPage);
          this.userRepositories.update((current) =>
            this.mergeRepositories(current, repositories),
          );
          this.hasMoreUser.set(repositories.length === this.pageSize);
        },
        error: (error: unknown) => {
          this.userLoadMoreError.set(this.getErrorMessage(error));
        },
      });
  }

  protected loadMorePublic(): void {
    if (this.loadingMorePublic() || !this.hasMorePublic()) return;

    const nextPage = this.publicPage() + 1;
    this.loadingMorePublic.set(true);
    this.publicLoadMoreError.set('');

    this.repositoriesService
      .repositorieListPublic(nextPage)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingMorePublic.set(false)),
      )
      .subscribe({
        next: (response) => {
          const repositories = response.data.filter((repository) => !repository.private);
          this.publicPage.set(nextPage);
          this.publicRepositories.update((current) =>
            this.mergeRepositories(current, repositories),
          );
          this.hasMorePublic.set(response.data.length === this.pageSize);
        },
        error: (error: unknown) => {
          this.publicLoadMoreError.set(this.getErrorMessage(error));
        },
      });
  }

  private loadInitialRepositories(): void {
    forkJoin({
      publicResult: this.repositoriesService.repositorieListPublic(1),
      userResult: this.repositoriesService.repositorieListUser(1),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({ publicResult, userResult }) => {
          this.publicRepositories.set(publicResult.data.filter((repo) => !repo.private));
          this.userRepositories.set(userResult);
          this.hasMorePublic.set(publicResult.data.length === this.pageSize);
          this.hasMoreUser.set(userResult.length === this.pageSize);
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
